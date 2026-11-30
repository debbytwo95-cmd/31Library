import { FanGallery } from './components/fan-gallery';

const files = ['apple-gradient-blur.jpg', 'red-flower-motion-blur.jpg', 'yellow-lily-sky.jpg', 'peach-gradient-blur.jpg', 'doves-orange-silhouette.jpg'];
const descriptions = ['红苹果柔焦渐变', '红色花影动态模糊', '黄色百合与蓝天', '粉橙渐变柔焦', '橙色人影与白鸽'];
const items = files.map((file, i) => ({ src: '../../../../assets/images/' + file, alt: descriptions[i] }));

// Resolve the relative image URLs against the page hosting this example.
export function Example() {
  return <FanGallery items={items} cardWidth={162} aspectRatio={0.8} spacing={0.69}
    curve={0.14} tilt={14.5} lift={42} spread={0.2} stackFrom="left" speed={0.7}
    stagger={0.09} bounce={0.35} hoverSpeed={0.28} radius={18} entrance="stack"
    trigger="scroll" viewportStart={75} once={true} showTitle={false} />;
}
