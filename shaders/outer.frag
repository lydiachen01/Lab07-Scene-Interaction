precision highp float;

uniform sampler2D uTexture;

varying vec3 objectPos;

const float PI = 3.141592653589793;

vec2 textureLocation(vec3 dirWorld) {
    dirWorld = normalize(dirWorld);
    float u = 0.5 + atan(dirWorld.z, dirWorld.x) / (2.0 * PI);
    float v = 0.5 - asin(dirWorld.y) / PI;
    return vec2(fract(u), clamp(v, 0.0, 1.0));
}
void main() {
    vec2 texCoords = textureLocation(objectPos);
    gl_FragColor = texture2D(uTexture, texCoords);
}