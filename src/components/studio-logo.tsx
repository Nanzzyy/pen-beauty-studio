import Image from "next/image";
import logo from "@/app/icon.png";

export function StudioLogo({ seal = false }: { seal?: boolean }) {
  return (
    <span className={seal ? "studio-logo studio-logo-seal" : "studio-logo studio-logo-wordmark"} aria-hidden="true">
      <Image src={logo} alt="" sizes={seal ? "104px" : "220px"} />
    </span>
  );
}
