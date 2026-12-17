// Local spill stays attached to the model as the viewer orbits.
function spill(material, key, source) {
  material.customProgramCacheKey = () => key;
  material.onBeforeCompile = shader => {
    const varying = "varying vec3 vGalleryPoint;\n";
    shader.vertexShader = varying + shader.vertexShader.replace("#include <project_vertex>",
      "vGalleryPoint = (modelMatrix * vec4(transformed, 1.)).xyz;\n#include <project_vertex>");
    shader.fragmentShader = varying + shader.fragmentShader.replace("#include <opaque_fragment>",
      source + "\n#include <opaque_fragment>");
  };
}

export function remoteFinish(mat) {
  if (mat.name.includes("_Device_") || mat.name.includes("_Remote_")) {
    // Broad rectangular softbox reflected in the satin upper shells.
    spill(mat, "remote-softbox", `
      vec3 worldN = inverseTransformDirection(normal, viewMatrix);
      vec3 reflected = reflect(normalize(vGalleryPoint - cameraPosition), worldN);
      float strip = smoothstep(.66, .995, dot(reflected, normalize(vec3(-.85,.62,-.26))));
      outgoingLight += diffuseColor.rgb * vec3(4.1,4.5,5.) * strip * max(worldN.y,0.);
    `);
    return;
  }
  if (!mat.name.includes("_TV_")) return;
  spill(mat, "tv-reflection", `
    vec2 screen = vGalleryPoint.xy;
    vec2 blue = (screen - vec2(.43, .006)) * vec2(5., 7.);
    vec2 violet = (screen - vec2(.09, -.04)) * vec2(8., 6.);
    float panel = smoothstep(-.208, -.18, screen.y);
    outgoingLight = mix(outgoingLight, outgoingLight * .19
      + vec3(.001, .011, .033) * exp(-dot(blue,blue))
      + vec3(.022, .002, .021) * exp(-dot(violet,violet)), panel);
  `);
}

export function lanternFinish(mat) {
  if (mat.emissiveMap) {
    mat.emissiveIntensity = mat.name.includes("Window") ? 1.18 : 1.52;
    return;
  }
  spill(mat, "lantern-pair", `
    vec3 a = vGalleryPoint - vec3(.367, -.208, -.431);
    vec3 b = vGalleryPoint - vec3(.069, -.275, -.44);
    float warmth = .018 / (.004 + dot(a,a)) + .012 / (.003 + dot(b,b));
    float pools = exp(-100. * dot(a.xz,a.xz)) + exp(-138. * dot(b.xz,b.xz));
    outgoingLight += vec3(1., .52, .16) * (diffuseColor.rgb * warmth
      + (.09 + diffuseColor.rgb) * pools * (1. - smoothstep(-.464,-.44,vGalleryPoint.y)));
  `);
}

export function stationFinish(mat) {
  // Preserve the per-map emission strengths in the GLB. The covers are
  // separate from the LED panels, even where Maya used a shared atlas.
  if (mat.name === "GateLens" || mat.name === "StationGlass") {
    mat.depthWrite = false;
    return;
  }
  if (mat.emissiveMap) mat.emissiveMap.anisotropy = 4;
  const gate = mat.name.startsWith("ma_");
  const floor = mat.name.includes("Ground");
  const ceiling = mat.name.includes("ce_ceiling_S");
  if (!gate && !floor && !ceiling) return;
  // Same world positions as light_01 through light_04. The strips move
  // across the brushed metal as the camera moves, but the diffuse spill stays put.
  spill(mat, "station-strips-" + (gate ? "gate" : floor ? "floor" : "ceiling"), `
    vec3 p = vGalleryPoint;
    vec3 N = inverseTransformDirection(normal, viewMatrix);
    vec3 ray = reflect(normalize(p - cameraPosition), N);
    vec2 hit = p.xz + ray.xz * (.131 - p.y) / max(.035, ray.y);
    vec2 a = vec2(-.19,.018);
    vec2 b = vec2(-.41,.467);
    vec2 da = (p.xz - a) * vec2(3.7,5.0);
    vec2 db = (p.xz - b) * vec2(3.7,5.0);
    float wash = exp(-dot(da,da)) + exp(-dot(db,db));
    ${ceiling ? `
      outgoingLight += diffuseColor.rgb * (.32 + wash * 1.35);
    ` : `
      vec2 ra = max(abs(hit-a) - vec2(.13,.012),vec2(0.));
      vec2 rb = max(abs(hit-b) - vec2(.13,.012),vec2(0.));
      float gloss = min(dot(ra,ra),dot(rb,rb));
      float strip = exp(-gloss / (.0003 + .024 * roughnessFactor * roughnessFactor));
      outgoingLight += vec3(.96,.98,1.) * (
        diffuseColor.rgb * (.12 + .32 * wash) * (.55 + .45 * N.y)
        + strip * smoothstep(.035,.24,ray.y) * (.035 + .32 * metalnessFactor) * (1. - .68*roughnessFactor));
      ${gate ? `
        float panel = smoothstep(-.172,-.062,p.y);
        outgoingLight += vec3(.057,.058,.063) * panel * metalnessFactor;
        outgoingLight *= .78 + .22 * smoothstep(-.174,-.151,p.y);
      ` : `
        vec2 foot = max(abs(p.xz-vec2(-.348,.598))-vec2(.016,.042),vec2(0.));
        float shadow = dot(foot,foot);
        for(int i=0;i<3;++i){
          vec2 d = max(abs(p.xz-vec2(i == 0 ? -.381 : -.265 + float(i-1)*.083,.598))-vec2(.012,.041),vec2(0.));
          shadow = min(shadow,dot(d,d));
        }
        outgoingLight *= 1. - .53 * exp(-shadow / .00012);
      `}
    `}
  `);
}

// The flame is the centre of fireShape in Maya's exported coordinates.
export function espressoFinish(mat) {
  if (mat.transparent) {
    mat.depthWrite = false;
    if (mat.name === "CandleGlass") {
      spill(mat, "espresso-candle-glass", `
        float warmth = exp(-90. * pow(abs(vGalleryPoint.y + .44), 2.));
        outgoingLight += vec3(1.6, .53, .08) * warmth;
        diffuseColor.a += .21 * warmth;
      `);
    }
    return;
  }
  if (mat.name === "CandleWax") return;
  spill(mat, "espresso-room", `
    // The red channel holds contact AO. Green and blue hold visibility
    // toward the candle and broad window respectively.
    float flameVisibility = 1.;
    #ifdef USE_AOMAP
      vec3 roomVisibility = texture2D(aoMap, vAoMapUv).rgb;
      flameVisibility = mix(.09,1.,roomVisibility.g);
      outgoingLight *= mix(.3,1.,roomVisibility.b) * mix(.4,1.,roomVisibility.r);
    #endif
    vec3 delta = vec3(-.267,-.431,-.057) - vGalleryPoint;
    float r2 = dot(delta,delta);
    vec3 N = inverseTransformDirection(normal,viewMatrix);
    vec3 V = normalize(cameraPosition - vGalleryPoint);
    float facing = max(dot(N,normalize(delta)),0.);
    float shine = pow(max(dot(normalize(delta),reflect(-V,N)),0.),24.);
    // The upper housing shades the drip tray. Keep the polished rim bright.
    float horizontal = smoothstep(.76,.98,N.y) * metalnessFactor;
    float tray = 1. - smoothstep(-.56,-.52,vGalleryPoint.y);
    outgoingLight *= 1. - horizontal * mix(.31,.52,tray);
    vec3 candle = vec3(1.,.38,.095) * .032 / (.014+r2);
    outgoingLight += flameVisibility * candle * (diffuseColor.rgb*(.14+.86*facing) + .30*shine);
    // The steel reflects the room probe. Fade out fine brushed grain at distance.
    float brushed = .95 + .05 * sin(1500. * vGalleryPoint.y)
      * (1. - smoothstep(.00035,.002,fwidth(vGalleryPoint.y)));
    outgoingLight *= mix(1.,brushed,metalnessFactor);
  `);
}
