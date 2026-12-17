// Sun_036: area-filtered in linear RGB, rotated and graded for the blue night fill.
// The emitter is the centre of glassShape. The beam follows the barrel in
// world space, so moving the camera never moves the light across the paper.
export function flashlightFinish(material) {
  if (material.name === "md2_Glass_S.1002") {
    material.transparent = false;
    material.opacity = 1;
    material.depthWrite = true;
    material.emissive.setRGB(5.5, 1.52, .49);
    material.roughness = .25;
    return;
  }
  material.customProgramCacheKey = () => "flashlight-spill-1";
  material.onBeforeCompile = shader => {
    const varying = "varying vec3 vLampPosition;\n";
    shader.vertexShader = varying + shader.vertexShader.replace(
      "#include <project_vertex>",
      "vLampPosition = (modelMatrix * vec4(transformed, 1.)).xyz;\n#include <project_vertex>"
    );
    shader.fragmentShader = varying + shader.fragmentShader.replace(
      "#include <opaque_fragment>", `
        vec3 delta = vLampPosition - vec3(-.29676, -.44461, -.06441);
        vec3 axis = normalize(vec3(.244, -.018, .97));
        float along = dot(delta, axis);
        vec3 radial = delta - axis * along;
        float width = .033 + .36 * max(0., along);
        float r2 = dot(radial, radial) / (width * width);
        float beam = smoothstep(-.01, .024, along) * exp(-1.35 * r2);
        vec3 N = inverseTransformDirection(normal, viewMatrix);
        float facing = max(0., dot(N, normalize(-delta)));
        float d2 = dot(delta, delta);
        vec3 spill = vec3(1., .034, .018) * (.004 / (.002 + d2));
        vec3 cone = vec3(1., .19, .08) * beam * (.33 / (.012 + d2));
        outgoingLight += (spill + cone) * (diffuseColor.rgb + .024) * (.23 + .77 * facing);
        #include <opaque_fragment>`
    );
  };
}
