const shader = "\nvarying vec2 vUv;\n\nvoid main()\n{\n   gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);\n\n   vUv = uv;\n}";
export default shader;
