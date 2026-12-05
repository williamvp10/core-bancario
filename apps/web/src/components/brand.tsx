import Image from "next/image";

export const brandName = "Core Bancario";

export function Brand() {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap font-semibold tracking-tight">
      <Image src="/icon.svg" alt="" width={36} height={36} unoptimized />
      {brandName}
    </span>
  );
}
