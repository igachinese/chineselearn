import { mkdir, cp } from "node:fs/promises";
await mkdir("dist", { recursive: true });
for (const name of ["index.html","style.css","app.js","games.js","student.js","course.js","sounds.js","audio","assets"]) {
  await cp(name, "dist/" + name, {recursive:true});
}

