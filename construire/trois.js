// Les morceaux de Three.js (licence MIT) dont le jeu se sert. `npm run trois` en fait vendor/trois.js.
export {
  WebGLRenderer, Scene, PerspectiveCamera, Fog, Color, HemisphereLight, DirectionalLight, PointLight,
  Object3D, Group, Mesh, SkinnedMesh, Skeleton, Sprite, SpriteMaterial, Points, PointsMaterial, MeshStandardMaterial, MeshBasicMaterial, MeshLambertMaterial,
  Shape, Path, ExtrudeGeometry, ShapeGeometry, BoxGeometry, CylinderGeometry, PlaneGeometry, CircleGeometry, SphereGeometry, ConeGeometry, TorusGeometry, LatheGeometry, OctahedronGeometry, IcosahedronGeometry, DodecahedronGeometry, TubeGeometry, CapsuleGeometry,
  BufferGeometry, BufferAttribute, Float32BufferAttribute, CanvasTexture, ShaderMaterial, CustomBlending, OneFactor, OneMinusSrcAlphaFactor, AddEquation, SRGBColorSpace, NearestFilter, LinearFilter, RepeatWrapping, DoubleSide, BackSide, AdditiveBlending, NormalBlending,
  Vector2, Vector3, Quaternion, Euler, Matrix3, Matrix4, Box3, CatmullRomCurve3, QuadraticBezierCurve3, ACESFilmicToneMapping, AgXToneMapping, NeutralToneMapping, PCFSoftShadowMap, PCFShadowMap, AnimationMixer, AnimationClip, LoopOnce, LoopRepeat, MathUtils, PMREMGenerator,
} from 'three';
export { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
export { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
export { clone as clonerSquelette } from 'three/addons/utils/SkeletonUtils.js';
export { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
