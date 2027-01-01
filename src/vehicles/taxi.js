// Append after existing models so saved fleet indices stay stable.
family25[fleet.length]=family25[2]
fleet.push({...fleet[2],i:fleet.length,name:'Taxi',taxi:true,paint:['#ffbd06'],
  L:5.28,B:1.96,mass:1790,hp:235,max:195,acc:6.5,brake:13,radius:5.95,
  weight:3})

const taxiBody=new Image()
taxiBody.onload=()=>{
  carBody.clear()
  if(garage.open&&fleet[+model24.value]?.taxi)preview24()
}
taxiBody.src='data:image/webp;base64,@@asset:taxi.webp@@'

// Compress the painted panels using the same dent field as the wheels and
// lights. This runs only when baking a new damage state into the sprite cache.
function paintBodySprite(q,L,B,dents,warp,image,margin=.09){
  const sourceWidth=image.naturalWidth||image.width,sourceHeight=image.naturalHeight||image.height
  const width=Math.round(L*80),height=Math.round(B*80),mirrors=Math.round(height*margin)
  q.save()
  q.resetTransform()
  q.translate(Math.round((q.canvas.width-width)/2),Math.round((q.canvas.height-height)/2))
  q.imageSmoothingQuality='high'
  if(!dents){
    q.drawImage(image,0,-mirrors,width,height+2*mirrors)
  }else{
    // Bend rows at the bumpers, then columns along the sides. Only the
    // outer panels move, leaving the roof lettering and cabin intact.
    const temp=document.createElement('canvas')
    temp.width=width;temp.height=height+2*mirrors
    const t=temp.getContext('2d')
    const row=sourceHeight/temp.height
    const left=Math.round(width*.26),right=width-left
    const edge=sourceWidth*left/width
    t.drawImage(image,edge,0,sourceWidth-2*edge,sourceHeight,left,0,right-left,temp.height)
    for(let j=0;j<temp.height;j++){
      const v=2*(j-mirrors+.5)/height-1
      const rear=(1+warp(dents,-1,v)[0])*width/2
      const nose=(1+warp(dents,1,v)[0])*width/2
      t.drawImage(image,0,j*row,edge,row,rear,j,left-rear,1)
      t.drawImage(image,sourceWidth-edge,j*row,edge,row,right,j,nose-right,1)
    }
    const top=Math.round(height*.24),bottom=height-top
    q.drawImage(temp,0,top+mirrors,width,bottom-top,0,top,width,bottom-top)
    for(let i=0;i<width;i++){
      const u=2*(i+.5)/width-1
      const a=(1+warp(dents,u,-1)[1])*height/2-mirrors
      const b=(1+warp(dents,u,1)[1])*height/2+mirrors
      q.drawImage(temp,i,0,1,top+mirrors,i,a,1,top-a)
      q.drawImage(temp,i,bottom+mirrors,1,top+mirrors,i,bottom,1,b-bottom)
    }
  }
  q.restore()
}
