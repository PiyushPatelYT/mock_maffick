const shader = "precision mediump float;\n\nattribute float timeOffset;\nvarying vec2 vUv;\nvarying vec3 vPosition;\nvarying float vTimeOffset;\n\nvoid main() {\n    vec4 worldPosition = instanceMatrix * vec4(position, 1.0);\n    vPosition = position;\n    vTimeOffset = timeOffset;\n    \n    gl_Position = projectionMatrix * viewMatrix * worldPosition;\n    vUv = uv;\n}";
export default shader;
