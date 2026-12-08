import { ImageResponse } from "next/og";
export const size = { width: 64, height: 64 };
export const contentType = "image/png";
export default function Icon() {
  return new ImageResponse(<div style={{display:"flex",alignItems:"center",justifyContent:"center",background:"#fa7944",color:"#170d09",width:"100%",height:"100%",borderRadius:14,fontSize:29,fontWeight:800}}>SK</div>,size);
}

