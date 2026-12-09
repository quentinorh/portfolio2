import Image from "next/image";

type PortraitProps = {
  size?: number;
  priority?: boolean;
};

export default function Portrait({ size = 240, priority = false }: PortraitProps) {
  return (
    <Image
      src="/portrait-quentin.png"
      alt="Portrait de Quentin Orhant"
      width={size}
      height={size}
      priority={priority}
      className="rounded-full object-cover outline-[1.5px] outline-dashed outline-accent outline-offset-8"
      style={{ width: size, height: size }}
    />
  );
}
