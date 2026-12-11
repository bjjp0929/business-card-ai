const maxCorrectionPixels = 12_000_000;

function surface(width, height) {
  if (width * height > maxCorrectionPixels) throw new Error("image_too_large_for_correction");
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, width);
  canvas.height = Math.max(1, height);
  return [canvas, canvas.getContext("2d", { willReadFrequently: true })];
}

function solve(matrix) {
  for (let column = 0; column < matrix.length; column++) {
    let pivot = column;
    for (let row = column + 1; row < matrix.length; row++) {
      if (Math.abs(matrix[row][column]) > Math.abs(matrix[pivot][column])) pivot = row;
    }
    [matrix[pivot], matrix[column]] = [matrix[column], matrix[pivot]];
    const diagonal = matrix[column][column];
    if (Math.abs(diagonal) < 1e-10) throw new Error("invalid_corners");
    matrix[column] = matrix[column].map(value => value / diagonal);
    for (let row = 0; row < matrix.length; row++) {
      if (row === column) continue;
      const factor = matrix[row][column];
      matrix[row] = matrix[row].map((value, index) => value - factor * matrix[column][index]);
    }
  }
  return matrix.map(row => row.at(-1));
}

export function validCorners(corners) {
  return corners.length === 4 && corners.every(([x,y]) => x >= 0 && y >= 0 && x <= 1 && y <= 1) &&
    corners.every((a, i) => {
      const b = corners[(i+1)%4];
      const c = corners[(i+2)%4];
      return (b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]) > 0.015;
    });
}

function rectify(canvas, context, corners) {
  if (!validCorners(corners)) throw new Error("invalid_corners");
  const points = corners.map(([x,y]) => [x*(canvas.width-1), y*(canvas.height-1)]);
  const distance = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1]);
  const width = Math.round(Math.max(distance(points[0],points[1]),distance(points[2],points[3])));
  const height = Math.round(Math.max(distance(points[0],points[3]),distance(points[1],points[2])));
  const positions = [[0,0],[1,0],[1,1],[0,1]];
  const [a,b,c,d,e,f,g,h] = solve(positions.flatMap(([x,y],i) => {
    const [u,v] = points[i];
    return [[x,y,1,0,0,0,-x*u,-y*u,u],[0,0,0,x,y,1,-x*v,-y*v,v]];
  }));
  const [output, outputContext] = surface(width,height);
  const input = context.getImageData(0,0,canvas.width,canvas.height).data;
  const rectified = outputContext.createImageData(width,height);
  for (let y=0; y<height; y++) {
    const ny=y/Math.max(1,height-1);
    for (let x=0; x<width; x++) {
      const nx=x/Math.max(1,width-1);
      const scale=g*nx+h*ny+1;
      const px=Math.max(0,Math.min(canvas.width-1,(a*nx+b*ny+c)/scale));
      const py=Math.max(0,Math.min(canvas.height-1,(d*nx+e*ny+f)/scale));
      const sx=Math.floor(px), sy=Math.floor(py);
      const x1=Math.min(sx+1,canvas.width-1), y1=Math.min(sy+1,canvas.height-1);
      const dx=px-sx, dy=py-sy;
      const offset=(y*width+x)*4;
      for (let channel=0; channel<4; channel++) {
        const top=(1-dx)*input[(sy*canvas.width+sx)*4+channel]+dx*input[(sy*canvas.width+x1)*4+channel];
        const bottom=(1-dx)*input[(y1*canvas.width+sx)*4+channel]+dx*input[(y1*canvas.width+x1)*4+channel];
        rectified.data[offset+channel]=(1-dy)*top+dy*bottom;
      }
    }
  }
  outputContext.putImageData(rectified,0,0);
  return [output,outputContext];
}

function rotate(canvas, rotation) {
  const flip = rotation === 90 || rotation === 270;
  const [output, context] = surface(flip?canvas.height:canvas.width,flip?canvas.width:canvas.height);
  context.translate(output.width/2,output.height/2);
  context.rotate(rotation*Math.PI/180);
  context.drawImage(canvas,-canvas.width/2,-canvas.height/2);
  context.resetTransform();
  return [output,context];
}

function liftShadows(canvas, context) {
  const {width,height}=canvas;
  const image=context.getImageData(0,0,width,height);
  const pixels=image.data;
  const lum = index => Math.round(.2126*pixels[index]+.7152*pixels[index+1]+.0722*pixels[index+2]);
  const columns=12, rows=8;
  const tiles=new Float32Array(columns*rows);
  for (let row=0; row<rows; row++) {
    for (let col=0; col<columns; col++) {
      const histogram=new Uint32Array(256);
      let count=0;
      for (let y=Math.floor(row*height/rows); y<(row+1)*height/rows; y+=3) {
        for (let x=Math.floor(col*width/columns); x<(col+1)*width/columns; x+=3) {
          histogram[lum((y*width+x)*4)]++;
          count++;
        }
      }
      let value=255;
      let cumulative=histogram[value];
      while (value>0 && cumulative<count*.18) cumulative+=histogram[--value];
      tiles[row*columns+col]=value;
    }
  }
  for (let y=0; y<height; y++) {
    const fy=Math.max(0,Math.min(rows-1,y*rows/height-.5));
    const y0=Math.floor(fy), y1=Math.min(y0+1,rows-1);
    for (let x=0; x<width; x++) {
      const fx=Math.max(0,Math.min(columns-1,x*columns/width-.5));
      const x0=Math.floor(fx), x1=Math.min(x0+1,columns-1);
      const top=tiles[y0*columns+x0]+(fx-x0)*(tiles[y0*columns+x1]-tiles[y0*columns+x0]);
      const bottom=tiles[y1*columns+x0]+(fx-x0)*(tiles[y1*columns+x1]-tiles[y1*columns+x0]);
      const background=top+(fy-y0)*(bottom-top);
      const index=(y*width+x)*4;
      const value=255-(background-lum(index))*1.55;
      pixels[index]=pixels[index+1]=pixels[index+2]=value;
    }
  }
  context.putImageData(image,0,0);
}

export async function prepareOcrImage(file, {rotation=0, corners=[], contrast=false} = {}) {
  if (!rotation && !corners.length && !contrast) return file;
  const bitmap=await createImageBitmap(file);
  try {
    let [canvas,context]=surface(bitmap.width,bitmap.height);
    context.fillStyle="white";
    context.fillRect(0,0,canvas.width,canvas.height);
    context.drawImage(bitmap,0,0);
    if (corners.length) [canvas,context]=rectify(canvas,context,corners);
    if (rotation) [canvas,context]=rotate(canvas,rotation);
    if (contrast) liftShadows(canvas,context);
    return await new Promise((resolve,reject) => canvas.toBlob(blob => {
      if (blob) resolve(blob);
      else reject(new Error("preprocessing_failed"));
    },"image/png"));
  } finally {
    bitmap.close();
  }
}
