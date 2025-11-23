precision highp float;

varying vec3 v_worldPos;
varying vec3 v_worldNormal;
varying vec3 objectPos;

uniform vec3 u_lightDirWorld;
uniform float u_blend;
uniform int u_diffuse;
uniform vec3 u_cameraPosWorld;
uniform sampler2D uTexture;
uniform sampler2D uObjectTexture;

const float PI = 3.141592653589793;

vec2 textureLocation(vec3 dirWorld) {
    dirWorld = normalize(dirWorld);
    float u = 0.5 + atan(dirWorld.z, dirWorld.x) / (2.0 * PI);
    float v = 0.5 - asin(dirWorld.y) / PI;
    return vec2(fract(u), clamp(v, 0.0, 1.0));
}

void main() {
    vec3 N = normalize(v_worldNormal);
    vec3 V = normalize(u_cameraPosWorld - v_worldPos);
    vec3 L = normalize(-u_lightDirWorld);

    // reflection
    vec3 R = reflect(-V, N);
    vec2 uv = textureLocation(R);
    vec3 envColor = texture2D(uTexture, uv).rgb;

    // diffuse
    // use this later
    float diff = max(dot(N, L), 0.0);

    // texture color
    vec2 objUV = textureLocation(objectPos);
    vec3 objectTextureColor = texture2D(uObjectTexture, objUV).rgb;

    // combine
    vec3 blendedColor = mix(envColor, objectTextureColor, u_blend);
    if (u_diffuse == 1) {
        blendedColor *= diff;
    }
    gl_FragColor = vec4(blendedColor, 1.0);
}