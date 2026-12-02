const tools = [
  {name:"ChatGPT",category:"Writing",tag:"AI assistant",icon:"✳",tone:"green",description:"An AI assistant for brainstorming, drafting, learning and working through ideas.",url:"https://chatgpt.com/"},
  {name:"Canva",category:"Design",tag:"Design platform",icon:"◈",tone:"violet",description:"A visual design platform for presentations, social posts and creative projects.",url:"https://www.canva.com/"},
  {name:"Notion",category:"Productivity",tag:"Workspace",icon:"N",tone:"orange",description:"A flexible workspace for notes, documents, project planning and team knowledge.",url:"https://www.notion.com/"},
  {name:"Grammarly",category:"Writing",tag:"Writing assistant",icon:"G",tone:"blue",description:"Writing support for clarity, tone and proofreading across everyday communication.",url:"https://www.grammarly.com/"},
  {name:"Trello",category:"Productivity",tag:"Project planning",icon:"▦",tone:"pink",description:"A visual board-based way to organize tasks, projects and collaborative workflows.",url:"https://trello.com/"},
  {name:"HubSpot",category:"Business",tag:"CRM platform",icon:"✺",tone:"yellow",description:"Customer relationship tools for managing contacts, sales activity and marketing.",url:"https://www.hubspot.com/"},
  {name:"Google Gemini",category:"Writing",tag:"AI assistant",icon:"✧",tone:"blue",description:"An AI assistant from Google for exploring ideas, learning and productivity.",url:"https://gemini.google.com/"},
  {name:"Figma",category:"Design",tag:"Interface design",icon:"◉",tone:"pink",description:"Collaborative tools for interface design, prototyping and product workflows.",url:"https://www.figma.com/"},
  {name:"Calendly",category:"Business",tag:"Scheduling",icon:"▣",tone:"violet",description:"Scheduling software that helps people coordinate meetings and appointments.",url:"https://calendly.com/"}
];
const grid=document.getElementById("toolGrid"), search=document.getElementById("toolSearch"), empty=document.getElementById("emptyState");
let active="All";
function render(){
  const q=(search?.value||"").trim().toLowerCase();
  const filtered=tools.filter(t=>(active==="All"||t.category===active)&&`${t.name} ${t.category} ${t.tag} ${t.description}`.toLowerCase().includes(q));
  grid.innerHTML=filtered.map(t=>`<article class="tool-card"><div class="tool-card-top"><div class="tool-icon ${t.tone}">${t.icon}</div><span class="tool-category">${t.category}</span></div><h3>${t.name}</h3><p>${t.description}</p><div class="tool-card-bottom"><span class="tool-tag">${t.tag}</span><a class="tool-link" href="${t.url}" target="_blank" rel="noopener noreferrer">Official website ↗</a></div></article>`).join("");
  empty.hidden=filtered.length!==0;
}
if(grid){render();search.addEventListener("input",render);document.getElementById("filters").addEventListener("click",e=>{const b=e.target.closest("button[data-filter]");if(!b)return;active=b.dataset.filter;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));render();});}
const menu=document.getElementById("menuToggle"),nav=document.getElementById("mainNav");
menu?.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open));});
document.getElementById("year")?.append(document.createTextNode(new Date().getFullYear()));
document.getElementById("newsletterForm")?.addEventListener("submit",e=>{e.preventDefault();document.getElementById("formMessage").textContent="Thanks for your interest! This demo form does not collect or send email addresses yet.";});
