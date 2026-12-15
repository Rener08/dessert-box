import * as T from 'three'
export function material(id:string,map:T.Texture){
 const glaze=['02','11','16','32','03','01'].includes(id)
 const baked=['06','24','12','07','13','35','42'].includes(id)
 const m=new T.MeshPhongMaterial({vertexColors:true,map,shininess:glaze?72:baked?19:38,specular:glaze?0x806060:baked?0x201218:0x614243})
 if(id==='01'){m.specular.setHex(0x282428);m.shininess=30}
 if(id==='14'||id==='09'){m.specular.setHex(0x926a5a);m.shininess=52}
 if(id==='02'){
  m.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <lights_phong_fragment>',`
    #include <lights_phong_fragment>
    float syrup=1.-smoothstep(.1,.35,diffuseColor.g);
    material.specularColor=mix(vec3(.065),vec3(.88,.72,.57),syrup);
    material.specularShininess=mix(23.,56.,syrup);`)
  }
 }
 if(id==='24'){m.specular.setHex(0x52351c);m.shininess=31}
 if(id==='11'){
  m.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    float edge=pow(1.-abs(dot(normalize(vViewPosition),normal)),1.7);
    outgoingLight+=vec3(.44,.012,.059)*smoothstep(-.8,.75,normal.y)+vec3(1.,.25,.34)*edge;
    #include <opaque_fragment>`)
  }
 }
 return m
}
