// Map a unit square to a convex quadrilateral using homogeneous coordinates.
// Convert the resulting projective transform to the element's CSS pixel units.
export function matrix(points,width,height) {
  const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=points
  const dx1=x1-x2,dx2=x3-x2,dy1=y1-y2,dy2=y3-y2
  const sx=x0-x1+x2-x3,sy=y0-y1+y2-y3
  const det=dx1*dy2-dx2*dy1
  const g=(sx*dy2-dx2*sy)/det, h=(dx1*sy-sx*dy1)/det
  const a=x1-x0+g*x1, b=x3-x0+h*x3
  const d=y1-y0+g*y1, e=y3-y0+h*y3
  return [a,d*height/width,0,g/width, b*width/height,e,0,h/height, 0,0,1,0, x0*width,y0*height,0,1]
}

export function convex(points){
  return points.every(([x,y],i)=>{
    const [u,v]=points[(i+1)%4], [s,t]=points[(i+2)%4]
    return (u-x)*(t-v)-(v-y)*(s-u)>.015
  })
}
