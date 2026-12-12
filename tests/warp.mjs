import assert from 'node:assert/strict'
import { matrix, convex } from '../site/warp.js'

const square = [[0,0],[1,0],[1,1],[0,1]]
assert(!convex([[0,0],[1,1],[0,1],[1,0]]))
assert(!convex([[0,0],[0,0],[1,1],[0,1]]))
for (const points of [square, [[0.15,0.07],[0.92,0.03],[1,0.97],[0.02,0.94]]]) {
  assert(convex(points))
  for (const w of [360,759,1920]) {
    const h = w*9/16, m = matrix(points,w,h)
    for (let i=0;i<4;i++) {
      const x = square[i][0]*w, y = square[i][1]*h
      const scale = m[3]*x+m[7]*y+m[15]
      assert(Math.abs((m[0]*x+m[4]*y+m[12])/scale-points[i][0]*w)<1e-6)
      assert(Math.abs((m[1]*x+m[5]*y+m[13])/scale-points[i][1]*h)<1e-6)
    }
  }
}
console.log('Projection corners and shape validation passed')
