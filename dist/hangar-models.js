// Linear-light probe combining the industrial windows of Peppermint Powerplant
// with a smaller Minedump Flats sky contribution. Its sun is peak limited
// before PMREM filtering to avoid unstable sub-pixel glints during orbit.
const environment = "hangar-light.hdr?v=dome-1";
export const hangarModels = {
  robot: {
    scene: 'gurren-lagann.glb.gz?v=frame-121', visor: true,
    direction: [.335, -.215, 1], textured: true, batchOrbit: true,
    nearClip: .025, orbit: {speed: .56, zoom: .85, maxPolar: .59 * Math.PI},
    finishMaterial: robotFinish, environment,
    textureStudio: { intensity: 1.08, key: 2.7, rim: 2.6, bounce: .29, fill: .17 },
    shadows: {direction: [-1, .24, .7], intensity: 3.85, size: 1024, normalBias: .002, bias: -.0001},
    textureExposure: 1.25, bakedOcclusion: true,
    studioFill: {env: .71, fill: .16, rim: 3.3, colors: ["#fff2ec", "#99c9ee", "#b0e0ff"]}
  },
  hangar: {
    scene: 'hangar.glb.gz?v=frame-4',
    textured: true, batchOrbit: true, textureExposure: 1.24, bakedOcclusion: true,
    finishMaterial: hangarFinish, environment,
    textureStudio: { intensity: .84, key: 2.23, rim: 1.52, bounce: .36, fill: .86 },
    studioFill: {env: .86, fill: .99, rim: 1.5, colors: ["#d3efff", "#b0ceed", "#f8ddcd"]},
    camera: {
      position: [.646596, -.237382, 1.455366],
      forward: [-.349303, .258819, -.900556],
      up: [.093595, .965926, .241303], frameTan: [.72, .405]
    }
  }
};

// Keep the original UDIM maps. Grade the red paint in linear light, before
// reflections, so warm brass, the visor and the emissive eyes stay distinct.
function robotFinish(material) {
  const eyes = material.name === "emission_S";
  if (eyes) {
    material.emissiveIntensity = 2.1;
    material.emissive.setRGB(1, 1.16, .46);
  }
  material.customProgramCacheKey = () => eyes ? "hangar-eyes" : "hangar-paint";
  material.onBeforeCompile = shader => {
    if (!eyes) shader.fragmentShader = shader.fragmentShader
      .replace("#include <color_fragment>", `#include <color_fragment>
        float lacquer = smoothstep(.03, .16, diffuseColor.r - max(diffuseColor.g, diffuseColor.b))
          * (1.0 - smoothstep(.24, .48, diffuseColor.g / max(.001, diffuseColor.r)));
        vec3 ruby = diffuseColor.rgb * vec3(.8, .64, .94);
        ruby.b += .009 * diffuseColor.r;
        diffuseColor.rgb = mix(diffuseColor.rgb, ruby, lacquer);`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
        roughnessFactor = clamp(roughnessFactor * .88 + .026 - lacquer * .032, .205, 1.0);`)
      .replace("#include <metalnessmap_fragment>", `#include <metalnessmap_fragment>
        metalnessFactor = min(1.0, metalnessFactor * 1.13);
        metalnessFactor = mix(metalnessFactor, 1.0, .16 * lacquer);`)
      // Widen thin specular peaks where the sampled normal varies rapidly.
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
        vec3 nx = dFdx(normal), ny = dFdy(normal);
        float variance = min(.075, .18 * (dot(nx, nx) + dot(ny, ny)));
        roughnessFactor = sqrt(min(1.0, roughnessFactor * roughnessFactor + variance));`);
    // Match the cool shadow floor and softer highlights of the composite.
    shader.fragmentShader = shader.fragmentShader.replace("#include <tonemapping_fragment>",
      `#include <tonemapping_fragment>
       gl_FragColor.rgb = gl_FragColor.rgb * vec3(.94, .95, .99) + vec3(.008, .012, .017);`);
  };
}

// Keep the Maya sphere light centers in world space. Expand their soft cores
// towards the camera, depth-tested against the hangar, in two draw calls.
function practical(material, red) {
  material.depthWrite = false;
  material.toneMapped = false;
  material.customProgramCacheKey = () => "practical-" + material.name;
  material.onBeforeCompile = shader => {
    shader.vertexShader = `
      varying vec2 lampUV;
      void main() {
        lampUV = uv * 2.0 - 1.0;
        vec4 center = modelViewMatrix * vec4(position, 1.0);
        // Keep the glow outside tiny ridges on the mounting frame.
        center.z += min(.029, -center.z * .018);
        center.xy += lampUV * ${red ? ".096" : ".17"};
        gl_Position = projectionMatrix * center;
      }`;
    shader.fragmentShader = `
      varying vec2 lampUV;
      void main() {
        float d = length(lampUV);
        float width = max(.008, fwidth(d) * .42);
        float radius = ${red ? ".051" : ".045"};
        float center = 1.0 - smoothstep(radius - width, radius + width, d);
        vec3 hue = ${red ? "vec3(1.0, .002, .067)" : "vec3(1.0, .32, .10)"};
        float halo = .81 * exp(-10. * d) + .23 * exp(-5. * d*d);
        float alpha = min(1.0, halo + .65 * center) * (1. - smoothstep(.8, 1., d));
        gl_FragColor = vec4(mix(hue, vec3(1., .9, .8), center * .67), alpha);
        #include <colorspace_fragment>
      }`;
  };
}

function hangarFinish(material) {
  if (material.name === "Maya_signal" || material.name === "Maya_amber") {
    practical(material, material.name === "Maya_signal");
    return;
  }
  if (material.name === "Hanger_emissive_S") {
    material.emissiveIntensity = 1.3;
    material.emissive.setRGB(1.0, .76, .68);
  }
  material.customProgramCacheKey = () => "hangar-metal";
  material.onBeforeCompile = shader => {
    shader.vertexShader = "varying vec3 bayPoint;\n" + shader.vertexShader.replace(
      "#include <begin_vertex>", `#include <begin_vertex>
        bayPoint = (modelMatrix * vec4(position, 1.0)).xyz;`);
    shader.fragmentShader = "varying vec3 bayPoint;\n" + shader.fragmentShader
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
        roughnessFactor = clamp(roughnessFactor * .9 + .048, .32, 1.);`)
      .replace("#include <metalnessmap_fragment>", `#include <metalnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, max(.255,roughnessFactor * .80),metalnessFactor);`)
      .replace("#include <tonemapping_fragment>", `#include <tonemapping_fragment>
        float high = smoothstep(-.42, .94, bayPoint.y);
        float rear = 1. - smoothstep(-1.8, -.38, bayPoint.z);
        float side = smoothstep(.45, .96, abs(bayPoint.x));
        float wall = smoothstep(-1., -.55, bayPoint.x);
        float shade = (.55 + .33 * high) * (1. - .19 * rear);
        float haze = .43 + .35 * high + .12 * (1. - wall);
        vec3 base = gl_FragColor.rgb;
        base = mix(base, vec3(dot(base, vec3(.213, .715, .072))), .19);
        vec3 steel = base * vec3(.83, .94, 1.03) * shade;
        vec3 air = vec3(.012, .019, .029) * haze;
        float skylight = smoothstep(.73, 1.04, bayPoint.y);
        // Local bounce from the overhead LED banks, side bays and back lamps.
        vec2 p = bayPoint.xz;
        float stripe = .5 + .5 * cos(6.68 * (p.y - .32) + (abs(p.x) - .7) * 4.);
        air += skylight * vec3(.009, .016, .022) * stripe;
        float spill = exp(-4. * abs(abs(p.x) - .78)) * stripe * high;
        air += vec3(.014, .024, .033) * spill;
        float bank = exp(-3.8 * abs(bayPoint.y - .26));
        float backGlow = exp(-9. * abs(p.x - .51) - 7. * abs(bayPoint.y - .70))
                      + exp(-6. * abs(p.x - .86) - 7. * abs(bayPoint.y))
                      + exp(-5. * abs(p.x - .06) - 5. * abs(bayPoint.y - .30));
        air += vec3(.061, .031, .015) * backGlow * rear;
        air += vec3(.012, .005, .002) * side * bank;
        air += vec3(.012, .011, .015) * rear * (.42 + high);
        gl_FragColor.rgb = mix(steel + air, base, smoothstep(.24, .72, base.g));`);
  };
}
