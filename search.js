window.PlatformSearch = {
  run(query){const q=(query||"").trim().toLowerCase();const d=PlatformStore.get();if(!q)return d.courses;return d.courses.filter(c=>[c.title,c.description,c.stage,c.level].join(" ").toLowerCase().includes(q));}
};