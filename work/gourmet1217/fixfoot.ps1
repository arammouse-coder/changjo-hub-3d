# c1d 구조 고치기(생성 없이): 책장 옆판 발을 3D 좌표 선까지 내림 + 바 오른쪽 끝 검은 틈 메움
. "$PSScriptRoot\patchlib.ps1"
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System; using System.Drawing;
public static class Fx {
  // 세로로 늘여 발 선(옛 → 새)까지 내림. 옛 발 y=oa+(x-x0)*ob, 새 발 y=na+(x-x0)*nb
  public static void Foot(Bitmap b,int x0,int x1,int top,double oa,double ob,double na,double nb){
    for(int x=x0;x<=x1;x++){ double of=oa+(x-x0)*ob-3, nf=na+(x-x0)*nb; int H=(int)Math.Ceiling(nf); var src=new Color[b.Height]; for(int y=top;y<=(int)of+1;y++) src[y]=b.GetPixel(x,y);
      for(int y=top;y<=H;y++){ double t=(y-top)/(nf-top); double sy=top+t*(of-top); int s0=(int)sy; double k=sy-s0; var A=src[Math.Min(s0,(int)of)]; var B=src[Math.Min(s0+1,(int)of)]; double dk=1-0.16*Math.Exp(-(nf-y)/3.0); double cov=Math.Min(1,Math.Max(0,nf-y+0.5)); var o=b.GetPixel(x,y);
        Func<int,int,int,int> f=(p,q,r)=>(int)Math.Max(0,Math.Min(255,((p*(1-k)+q*k)*dk)*cov+r*(1-cov))); b.SetPixel(x,y,Color.FromArgb(255,f(A.R,B.R,o.R),f(A.G,B.G,o.G),f(A.B,B.B,o.B))); }
      for(int y=H+1;y<H+16;y++){ double s=1-0.14*Math.Exp(-(y-nf)/5.0); var o=b.GetPixel(x,y); b.SetPixel(x,y,Color.FromArgb(255,(int)(o.R*s),(int)(o.G*s),(int)(o.B*s))); } } }
}
"@
$f="$PSScriptRoot\fix"; $b=[Pt]::Load("$f\c1d.png")
# 새 발 선 = c1 카메라로 투영한 (u5.45, v16.08→15.52, h1.05) = (1318,883)→(1385,897)
[Fx]::Foot($b,1316,1367,700,860.5,0.14,882.6,0.209)
$b.Save("$f\c1e.png"); $b.Dispose()
Save-Zoom "$f\c1e.png" "$f\c1e_z1.png" 1180 640 420 300 4
Save-Zoom "$f\c1e.png" "$f\c1e_z2.png" 1840 780 140 100 8
