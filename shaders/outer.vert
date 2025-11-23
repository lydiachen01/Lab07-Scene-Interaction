attribute vec3 a_position;
attribute vec3 a_normal;
uniform mat4 u_modelViewMatrix;
uniform mat4 u_projectionMatrix;
varying vec3 objectPos;

const float radius = 8.0;
void main() {
    vec4 position = u_projectionMatrix * u_modelViewMatrix * vec4(a_position * radius, 1.0);
    gl_Position = position;
    objectPos = a_position;
}