# 부분 보정 조각을 전경에 다시 합치기. Merge-Patch <바탕 bmp> <조각 png> x y w h <다각형(바탕 좌표)> 깃털
Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System; using System.Drawing; using System.Drawing.Drawing2D; using System.Drawing.Imaging; using System.Runtime.InteropServices;
public static class Pt {
  static byte[] Get(Bitmap b){ var r=b.LockBits(new Rectangle(0,0,b.Width,b.Height),ImageLockMode.ReadOnly,PixelFormat.Format32bppArgb); var a=new byte[r.Stride*b.Height]; Marshal.Copy(r.Scan0,a,0,a.Length); b.UnlockBits(r); return a; }
  static void Set(Bitmap b, byte[] a){ var r=b.LockBits(new Rectangle(0,0,b.Width,b.Height),ImageLockMode.WriteOnly,PixelFormat.Format32bppArgb); Marshal.Copy(a,0,r.Scan0,a.Length); b.UnlockBits(r); }
  public static Bitmap Load(string p){ using(var s=new Bitmap(p)){ var o=new Bitmap(s.Width,s.Height,PixelFormat.Format32bppArgb); using(var g=Graphics.FromImage(o)) g.DrawImage(s,new Rectangle(0,0,s.Width,s.Height)); return o; } }
  public static string Merge(Bitmap dst, string src, int x,int y,int w,int h, float[] poly, int feather){
    var lay=new Bitmap(w,h,PixelFormat.Format32bppArgb); using(var s=new Bitmap(src)) using(var g=Graphics.FromImage(lay)){ g.InterpolationMode=InterpolationMode.HighQualityBicubic; g.PixelOffsetMode=PixelOffsetMode.HighQuality; using(var ia=new ImageAttributes()){ ia.SetWrapMode(WrapMode.TileFlipXY); g.DrawImage(s,new Rectangle(0,0,w,h),0,0,s.Width,s.Height,GraphicsUnit.Pixel,ia);} }
    var m=new Bitmap(w,h,PixelFormat.Format32bppArgb); var pts=new PointF[poly.Length/2]; for(int i=0;i<pts.Length;i++) pts[i]=new PointF(poly[2*i]-x,poly[2*i+1]-y);
    using(var g=Graphics.FromImage(m)){ g.Clear(Color.Black); g.SmoothingMode=SmoothingMode.AntiAlias; g.FillPolygon(Brushes.White,pts); }
    var mb=Get(m); var a=new float[w*h]; for(int i=0;i<w*h;i++) a[i]=mb[i*4]/255f;
    for(int pass=0;pass<2&&feather>0;pass++){ var t=new float[w*h]; for(int j=0;j<h;j++)for(int i=0;i<w;i++){ float q=0;int n=0; for(int k=-feather;k<=feather;k++){int c=i+k; if(c>=0&&c<w){q+=a[j*w+c];n++;}} t[j*w+i]=q/n; } for(int j=0;j<h;j++)for(int i=0;i<w;i++){ float q=0;int n=0; for(int k=-feather;k<=feather;k++){int c=j+k; if(c>=0&&c<h){q+=t[c*w+i];n++;}} a[j*w+i]=q/n; } }
    var L=Get(lay); var D=Get(dst); int W=dst.Width; double e=0;int ne=0;
    for(int j=0;j<h;j++)for(int i=0;i<w;i++){ float k=a[j*w+i]; int X=x+i,Y=y+j; if(k<=0||X<0||Y<0||X>=W||Y>=dst.Height) continue; int p=(Y*W+X)*4,q=(j*w+i)*4; if(k>0.05&&k<0.95){ for(int c=0;c<3;c++) e+=Math.Abs(D[p+c]-L[q+c]); ne+=3; } for(int c=0;c<3;c++) D[p+c]=(byte)Math.Round(D[p+c]*(1-k)+L[q+c]*k); }
    Set(dst,D); lay.Dispose(); m.Dispose(); return "경계 평균 차이 "+(ne>0?(e/ne).ToString("F1"):"-"); }
}
"@
function Save-Zoom($src,$dst,$x,$y,$w,$h,$k){ $b=[Drawing.Bitmap]::FromFile($src); $o=New-Object Drawing.Bitmap ([int]($w*$k)),([int]($h*$k)); $g=[Drawing.Graphics]::FromImage($o); $g.InterpolationMode='HighQualityBicubic'; $g.DrawImage($b,(New-Object Drawing.Rectangle 0,0,$o.Width,$o.Height),(New-Object Drawing.Rectangle $x,$y,$w,$h),'Pixel'); $o.Save($dst); $g.Dispose();$o.Dispose();$b.Dispose() }
