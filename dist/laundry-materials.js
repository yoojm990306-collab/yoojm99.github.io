// grid1 feeds VRayBumpMtl1 AFTER the wood normal. Its UVs are the mesh UVs,
// not the 10x rotated transform used by the grain. Keep both signals independent.
function panelGrooves(mat, grid) {
  mat.customProgramCacheKey = () => "laundry-panel-v2";
  // Keep the original 10x grain UV transform. Reduce its relief independently
  // of the deeper panel seams carried by the second bump in the Maya graph.
  mat.normalScale.multiplyScalar(0.44);
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.panelCount = { value: grid.repeat[0] };
    shader.uniforms.panelWidth = { value: grid.width[0] };
    const varying = "varying vec2 panelUV; varying vec3 panelWorld;\n";
    shader.vertexShader = varying + shader.vertexShader.replace(
      "#include <uv_vertex>", "#include <uv_vertex>\npanelUV = uv; panelWorld = (modelMatrix * vec4(position, 1.)).xyz;"
    );
    shader.fragmentShader = varying + "uniform float panelCount, panelWidth;\n" +
      shader.fragmentShader.replace("#include <normal_fragment_maps>", `
      #include <normal_fragment_maps>
      float cycle = panelUV.x * panelCount;
      float gap = fract(cycle + 0.5) - 0.5;
      // Integrate the two bevels across a pixel to avoid shimmer during orbit.
      float pixel = max(fwidth(cycle), 0.0001);
      float lo = gap - 0.5 * pixel;
      float hi = gap + 0.5 * pixel;
      float leftLip = max(0., min(hi, 0.) - max(lo, -panelWidth)) / pixel;
      float rightLip = max(0., min(hi, panelWidth) - max(lo, 0.)) / pixel;
      float fade = 1. - smoothstep(0.28, 0.8, pixel);
      vec2 ux = dFdx(panelUV), uy = dFdy(panelUV);
      vec3 panelT = dFdx(-vViewPosition) * uy.y - dFdy(-vViewPosition) * ux.y;
      panelT *= sign(ux.x * uy.y - ux.y * uy.x) / max(length(panelT), 1e-12);
      normal = normalize(normal + panelT * (leftLip - rightLip) * fade * 0.53);
      float groove = clamp((leftLip + rightLip) * fade, 0., 1.);
      `).replace("#include <lights_physical_fragment>", `
      #include <lights_physical_fragment>
      // The packed red channel contains the authored reflection variation.
      material.specularColor *= clamp(texture2D(roughnessMap, vRoughnessMapUv).r * 2., 0.1, 1.);
      `).replace("#include <opaque_fragment>", `
      // Soft falloff from the strip along the back wall, with a warm return
      // above the sign. Apply joint occlusion to the whole lit panel.
      float rearWall = 1. - smoothstep(0., 0.04, abs(panelWorld.z + 0.719));
      float cove = smoothstep(0.138, 0.227, panelWorld.y);
      float pool = exp(-17. * pow(abs(panelWorld.x - 0.039), 2.));
      float spread = 1. - smoothstep(0.142, 0.222, panelWorld.y);
      spread *= mix(0.72, 1.0, smoothstep(0.051, 0.156, panelWorld.y));
      vec3 woodLight = outgoingLight * mix(vec3(0.92, 0.87, 0.82), vec3(0.58, 0.41, 0.26), cove);
      woodLight += vec3(0.032, 0.012, 0.003) * cove;
      woodLight += vec3(0.133, 0.134, 0.107) * pool * spread;
      woodLight += material.diffuseColor * vec3(0.26, 0.30, 0.34) * pool * spread;
      // The lip over the dryer bay recesses into the wall at y = 0.056.
      float lip = (1. - smoothstep(0.056, 0.061, panelWorld.y)) * step(-0.078, panelWorld.x);
      woodLight *= 1. - 0.66 * lip;
      outgoingLight = mix(outgoingLight, woodLight, rearWall) * (1. - 0.53 * groove);
      #include <opaque_fragment>
      `);
  };
}

// The 2K floor atlas has 28 periods per UV unit. Subpixel joints disappear in
// the mip chain at the render camera's grazing angle. Integrate their coverage
// over each pixel in the original UVs, including on reduced mobile textures.
function tileFloor(mat) {
  if (!mat.map || !mat.roughnessMap || !mat.normalMap) throw new Error("Missing floor layer");
  mat.customProgramCacheKey = () => "laundry-floor-v1";
  mat.onBeforeCompile = (shader) => {
    const varying = "varying vec2 floorXZ;\n";
    shader.vertexShader = varying + shader.vertexShader.replace(
      "#include <begin_vertex>", "#include <begin_vertex>\nfloorXZ = (modelMatrix * vec4(position, 1.)).xz;"
    );
    shader.fragmentShader = varying + `
      float tileJoint(float phase) {
        float gap = abs(fract(phase) - 0.5);
        float w = max(fwidth(phase), 0.0001);
        float coverage = max(0., min(gap + 0.5*w, 0.009) - max(gap - 0.5*w, -0.009));
        return (coverage / w) * (1. - smoothstep(0.25, 0.7, w));
      }
      // Static proximity to the washer plinths, door and two desk footprints.
      float baseDistance(vec2 p, vec2 lo, vec2 hi) {
        return length(max(max(lo - p, p - hi), vec2(0.)));
      }
    ` + shader.fragmentShader.replace("#include <roughnessmap_fragment>", `
      #include <roughnessmap_fragment>
      vec2 phase = vMapUv * 28.;
      float joint = max(tileJoint(phase.x), tileJoint(phase.y));
      diffuseColor.rgb *= 1. - 0.30 * joint;
      roughnessFactor = clamp(roughnessFactor + 0.07 + 0.22 * joint, 0., 1.);
    `).replace("#include <opaque_fragment>", `
      float leftEdge = mix(-0.227, -0.239, smoothstep(-0.07, -0.025, floorXZ.y));
      float rear = baseDistance(floorXZ, vec2(-0.086,-0.74), vec2(0.412,-0.62));
      float desk = min(baseDistance(floorXZ, vec2(-0.022,-0.307), vec2(0.216,-0.038)),
                       baseDistance(floorXZ, vec2(-0.020,0.187), vec2(0.242,0.434)));
      float wall = min(floorXZ.x - leftEdge, floorXZ.y + 0.719);
      float contact = min(min(rear, desk), wall);
      float shade = 1. - 0.43 * exp(-max(0., contact) * 74.);
      shade *= 1. - 0.15 * exp(-desk * 21.);
      float aisle = smoothstep(-0.629, -0.36, floorXZ.y);
      shade *= mix(0.70, 1.0, aisle);
      outgoingLight = (outgoingLight + material.diffuseColor * (0.025 * aisle + 0.083 * exp(-desk * 18.))) * shade;
      #include <opaque_fragment>
    `);
  };
}

// Broad bounce and falloff around the fixtures in this static room. The desk
// tops sit directly inside the overlap of several point-like glTF spot cones.
function roomBounce(mat, group, code) {
  mat.customProgramCacheKey = () => "laundry-room-" + group;
  mat.onBeforeCompile = (shader) => {
    const varying = "varying vec3 roomPos;\n";
    shader.vertexShader = varying + shader.vertexShader.replace(
      "#include <begin_vertex>", "#include <begin_vertex>\nroomPos = (modelMatrix * vec4(position, 1.)).xyz;"
    );
    shader.fragmentShader = varying + shader.fragmentShader.replace(
      "#include <opaque_fragment>", code + "\n#include <opaque_fragment>"
    );
  };
}

function leafBack(material, reverse) {
  reverse.colorSpace = material.map.colorSpace;
  reverse.needsUpdate = true;
  material.customProgramCacheKey = () => "laundry-leaves-v1";
  material.onBeforeCompile = (shader) => {
    shader.uniforms.leafReverse = { value: reverse };
    shader.fragmentShader = "uniform sampler2D leafReverse;\n" + shader.fragmentShader.replace(
      "#include <map_fragment>", `
      vec4 leafTexel = texture2D(map, vMapUv);
      vec3 leafUnderside = texture2D(leafReverse, vMapUv).rgb;
      if (!gl_FrontFacing) leafTexel.rgb = leafUnderside;
      diffuseColor *= leafTexel;`
    );
  };
}

// A GLTFLoader image decode failure can resolve to null without rejecting
// parseAsync. Check the actual decoded dependencies on both scene loads.
export async function prepareLaundry(gltf, extra) {
  const { parser, scene } = gltf;
  const data = parser.json;
  const expected = extra ? 56 : 111;
  if (data.textures.length !== expected || data.nodes.length !== (extra ? 14 : 117)) {
    throw new Error("Incomplete laundry scene");
  }
  const maps = await Promise.all(data.textures.map((_, i) => parser.getDependency("texture", i)));
  maps.forEach((texture, index) => {
    if (!texture?.image?.width || !texture.image.height) throw new Error("Missing laundry texture " + index);
  });
  const materials = new Set();
  scene.traverse(obj => {
    if (obj.isMesh) materials.add(obj.material);
    if (obj.userData.coincidentWith) obj.visible = false; // Duplicate of the yellow sign.
  });
  let layerCount = 0;
  for (const mat of materials) {
    const { mayaGrid, exposure, leafReverse } = mat.userData;
    if (mayaGrid) {
      if (!mat.normalMap || !mat.roughnessMap || !mat.map) throw new Error("Missing wall layer");
      panelGrooves(mat, mayaGrid);
      layerCount++;
    }
    // The original shells are double-sided for viewing. Render only their
    // back faces into the shadow map to avoid front-panel self-shadow bands.
    if (/^md_set[12]_/.test(mat.name)) {
      mat.shadowSide = 1; // THREE.BackSide
      roomBounce(mat, "stacked-washers", `
        // Account for the spread of the fluorescent area light on the enamel.
        outgoingLight -= 0.48 * reflectedLight.directDiffuse + 0.58 * reflectedLight.directSpecular;
      `);
    }
    if (mat.name.startsWith("md_glass_S_")) {
      // Intersect the view-dependent reflection on the convex rear doors
      // with the ceiling strips. The HDR alone has no interior fixtures.
      roomBounce(mat, "dryer-glass", `
        vec3 ray = inverseTransformDirection(reflect(-normalize(vViewPosition), normal), viewMatrix);
        float travel = (0.189 - roomPos.y) / max(ray.y, 0.01);
        vec2 hit = roomPos.xz + travel * ray.xz;
        float width = 1. - smoothstep(0.14, 0.225, abs(hit.x - 0.0865));
        float tube = 1. - smoothstep(0.018, 0.070, abs(hit.y + 0.3645));
        float spill = 1. - smoothstep(0.064, 0.172, abs(hit.y + 0.175));
        float reflection = width * (0.29 * tube + 0.17 * spill) * smoothstep(0.11, 0.34, ray.y);
        outgoingLight -= reflectedLight.directSpecular * 0.84;
        outgoingLight += vec3(0.69, 0.95, 0.75) * reflection;
      `);
    }
    if (mat.name === "bg_wall_S_BaseColor.1002" || mat.name === "paper_yellow") {
      roomBounce(mat, "notices", `
        float nearWall = 1. - smoothstep(0.005, 0.035, abs(roomPos.z + 0.719));
        float pool = exp(-22. * pow(abs(roomPos.x - 0.025), 2.));
        outgoingLight += vec3(0.11, 0.107, 0.076) * nearWall * (0.48 + 0.52 * pool);
      `);
    }
    if (mat.name === "bg_wall_S_BaseColor.1001") {
      roomBounce(mat, "trim", `
        float trim = 1. - smoothstep(0.002, 0.007, abs(roomPos.x - 0.041));
        outgoingLight += vec3(0.089, 0.061, 0.033) * trim * smoothstep(0.04, 0.12, roomPos.y);
      `);
    }
    if (mat.name === "bg_floor_S_BaseColor.1001") tileFloor(mat);
    if (mat.name === "ceiling_fluorescent") mat.emissive.setRGB(1.02, 1.02, 0.97);
    if (mat.name === "bg_ceiling_S_BaseColor.1001") {
      mat.color.setRGB(0.87, 0.56, 0.36);
      roomBounce(mat, "ceiling", `
        float dx = max(abs(roomPos.x - 0.087) - 0.187, 0.);
        vec2 dist = vec2(dx, roomPos.z + 0.558);
        float spread = exp(-370. * dot(dist, dist));
        outgoingLight += vec3(0.13, 0.13, 0.12) * spread * smoothstep(0.219, 0.23, roomPos.y);
      `);
    }
    if (mat.name.startsWith("md_desk_S_")) {
      roomBounce(mat, "desks", `
        float counter = step(-0.122, roomPos.y) * smoothstep(0.5, 0.97, inverseTransformDirection(normal, viewMatrix).y);
        outgoingLight = mix(outgoingLight + vec3(0.045, 0.049, 0.025)
          * smoothstep(-0.252, -0.19, roomPos.y) * (1. - smoothstep(-0.04, 0.187, roomPos.z)),
                            outgoingLight * vec3(0.39, 0.60, 0.77), counter);
      `);
    }
    // Warm return from the lit aisle reaches the front bank of machines.
    if (mat.name.startsWith("md_set3_S_")) {
      roomBounce(mat, "washers", `
        float frontBank = smoothstep(-0.06, 0.30, roomPos.z);
        outgoingLight += (vec3(0.024, 0.022, 0.011) + 0.108 * diffuseColor.rgb) * frontBank;
      `);
    }
    if (exposure) mat.color.multiplyScalar(2 ** exposure);
    if (Number.isInteger(leafReverse)) {
      leafBack(mat, maps[leafReverse]);
      layerCount++;
    }
    // Keep detail in the shadow toe of the viewer's Neutral tone curve.
    const surface = mat.onBeforeCompile;
    mat.onBeforeCompile = (shader, renderer) => {
      surface.call(mat, shader, renderer);
      shader.fragmentShader = shader.fragmentShader.replace("#include <tonemapping_fragment>", `
        #include <tonemapping_fragment>
        float roomLum = dot(gl_FragColor.rgb, vec3(0.2126, 0.7152, 0.0722));
        gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(roomLum), 0.16);
        gl_FragColor.rgb += vec3(0.0065, 0.006, 0.003) * (1. - smoothstep(0., 0.23, roomLum));
      `);
    };
  }
  if (layerCount !== (extra ? 5 : 1)) throw new Error("Missing laundry material layer");
}
