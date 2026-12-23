(() => { const { THREE, scene, info } = window.__app; scene.updateMatrixWorld(true); const out=[]; const rc=new THREE.Raycaster(); rc.camera=window.__app.camera; const T=[]; info.groups.StairGroup.parent.traverse(()=>{}); for(const n of ['B1Group','F1Group','StairGroup','ExteriorGroup']) info.groups[n].traverse(o=>{if(o.isMesh)T.push(o)});
 const hit=(o,d)=>{rc.set(new THREE.Vector3(...o),new THREE.Vector3(...d));return rc.intersectObjects(T,false).filter(h=>h.distance<2.5).map(h=>[+h.distance.toFixed(2),[].concat(h.object.material)[h.face.materialIndex]?.name||'?'].join(':')).slice(0,4).join(',')};
 for(const z of [2.5,1.2,-0.7,-3.2,-4.6]) for(let y=28;y<35.6;y+=0.75) out.push(['W',z,y,hit([1.2,z,-y],[-1,0,0])].join(' '));
 for(const z of [2.5,1.2,-0.7,-3.2,-4.6]) for(let x=0.6;x<7.6;x+=0.7) out.push(['N',z,x.toFixed(1),hit([x,z,-34.9],[0,0,-1])].join(' '));
 return out;})()
