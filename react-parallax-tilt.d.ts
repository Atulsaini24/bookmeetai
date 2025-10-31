// TypeScript declaration for react-parallax-tilt
declare module "react-parallax-tilt" {
  import * as React from "react";

  export interface TiltProps extends React.HTMLAttributes<HTMLDivElement> {
    tiltEnable?: boolean;
    tiltReverse?: boolean;
    tiltMaxAngleX?: number;
    tiltMaxAngleY?: number;
    perspective?: number;
    scale?: number;
    transitionSpeed?: number;
    gyroscope?: boolean;
    glareEnable?: boolean;
    glareMaxOpacity?: number;
    glareColor?: string;
    glareBorderRadius?: string;
    glarePosition?: "top" | "right" | "bottom" | "left" | "all";
    trackOnWindow?: boolean;
  }

  const Tilt: React.FC<TiltProps>;
  export default Tilt;
}
