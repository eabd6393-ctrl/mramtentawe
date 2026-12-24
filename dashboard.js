window.StudentDashboard = {
  summary(){const d=PlatformStore.get(),done=Object.values(d.progress).filter(Boolean).length;return {done,total:d.lessons.length||0,results:d.results.length};}
};