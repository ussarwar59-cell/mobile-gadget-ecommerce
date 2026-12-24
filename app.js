const cfg=window.NEXORA_CONFIG||{};
const money=n=>"৳"+Number(n||0).toLocaleString("en-BD");
const demoProducts=[
 {id:"demo1",name:"NEXORA Featured Smartphone",category:"Smartphones",price:28990,old_price:32990,description:"Demo product — replace from Admin Dashboard.",image_url:"",stock:8},
 {id:"demo2",name:"Everyday Smartwatch",category:"Smartwatches",price:3990,old_price:4990,description:"Demo product — replace from Admin Dashboard.",image_url:"",stock:12},
 {id:"demo3",name:"Wireless Audio Buds",category:"Audio",price:2490,old_price:2990,description:"Demo product — replace from Admin Dashboard.",image_url:"",stock:15},
 {id:"demo4",name:"Fast Charging Adapter",category:"Accessories",price:1290,old_price:1590,description:"Demo product — replace from Admin Dashboard.",image_url:"",stock:20}
];
let products=[...demoProducts],cart=[];
let sb=null;
if(cfg.SUPABASE_URL&&cfg.SUPABASE_ANON_KEY&&window.supabase)sb=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY);
const $=s=>document.querySelector(s);
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600)}
function showModal(id){$("#"+id).classList.add("show")}
function closeModal(id){$("#"+id).classList.remove("show")}
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>closeModal(b.dataset.close));
document.querySelectorAll(".modal-backdrop").forEach(m=>m.addEventListener("click",e=>{if(e.target===m)m.classList.remove("show")}));
function renderProducts(){const term=($("#productSearch")?.value||"").toLowerCase(),cat=$("#categoryFilter")?.value||"";const list=products.filter(p=>(!cat||p.category===cat)&&(`${p.name} ${p.category}`.toLowerCase().includes(term)));$("#productGrid").innerHTML=list.length?list.map(p=>`<article class="product-card"><div class="product-image">${p.image_url?`<img src="${escapeHtml(p.image_url)}" alt="${escapeHtml(p.name)}">`:"▯"}${p.old_price&&p.old_price>p.price?'<span class="sale-label">SPECIAL PRICE</span>':""}</div><div class="product-info"><small>${escapeHtml(p.category||"GADGETS")}</small><h3>${escapeHtml(p.name)}</h3><div class="price-line"><b>${money(p.price)}</b>${p.old_price&&p.old_price>p.price?`<del>${money(p.old_price)}</del>`:""}</div><button class="add-btn" data-add="${escapeHtml(p.id)}">ADD TO CART +</button></div></article>`).join(""):'<p class="loading">No products found. Try another search.</p>';document.querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>addToCart(b.dataset.add))}
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
async function loadProducts(){if(sb){const {data,error}=await sb.from("products").select("*").eq("is_active",true).order("created_at",{ascending:false});if(!error&&data?.length)products=data;else if(error)console.warn(error.message)}renderProducts()}
function addToCart(id){const p=products.find(x=>String(x.id)===String(id));if(!p)return;const found=cart.find(x=>x.id===id);if(found)found.qty++;else cart.push({...p,qty:1});renderCart();toast("Added to your cart")}
function renderCart(){$("#cartCount").textContent=cart.reduce((a,x)=>a+x.qty,0);$("#cartItems").innerHTML=cart.length?cart.map(p=>`<div class="cart-row"><span>${escapeHtml(p.name)} × ${p.qty}</span><span>${money(p.price*p.qty)} <button data-remove="${p.id}">Remove</button></span></div>`).join(""):'<p class="fine-print">Your cart is empty.</p>';$("#cartTotal").textContent=money(cart.reduce((a,x)=>a+x.price*x.qty,0));document.querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{cart=cart.filter(x=>String(x.id)!==b.dataset.remove);renderCart()})}
$("#cartOpen").onclick=()=>{renderCart();showModal("cartModal")};$("#checkoutBtn").onclick=()=>{if(!cart.length)return toast("Your cart is empty");closeModal("cartModal");showModal("checkoutModal")};
$("#checkoutForm").onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),order={customer_name:f.get("name"),phone:f.get("phone"),address:f.get("address"),payment_method:f.get("payment"),items:cart.map(p=>({product_id:p.id,name:p.name,qty:p.qty,unit_price:p.price})),total:cart.reduce((a,x)=>a+x.price*x.qty,0),status:"pending"};if(sb){const {error}=await sb.from("orders").insert(order);if(error){toast("Order could not be submitted. Please contact support.");console.error(error);return}}else{const msg=`NEXORA order request%0AName: ${encodeURIComponent(order.customer_name)}%0APhone: ${encodeURIComponent(order.phone)}%0AAddress: ${encodeURIComponent(order.address)}%0ATotal: ${order.total}`;if(cfg.WHATSAPP_NUMBER)window.open(`https://wa.me/${cfg.WHATSAPP_NUMBER}?text=${msg}`,"_blank");else toast("Demo mode: configure Supabase and WhatsApp first.");}cart=[];renderCart();e.target.reset();closeModal("checkoutModal");toast("Order request submitted")}
$("#complaintOpen").onclick=()=>showModal("complaintModal");
$("#complaintForm").onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),record={name:f.get("name"),phone:f.get("phone"),message:f.get("message")};if(sb){const {error}=await sb.from("complaints").insert(record);if(error){toast("Could not send. Please contact us on WhatsApp.");console.error(error);return}}else if(cfg.WHATSAPP_NUMBER){window.open(`https://wa.me/${cfg.WHATSAPP_NUMBER}?text=${encodeURIComponent("NEXORA complaint\n"+record.name+"\n"+record.phone+"\n"+record.message)}`,"_blank")}else{toast("Please configure support contact first.");return}e.target.reset();closeModal("complaintModal");toast("Thank you. Your message has been sent.")};
$("#productSearch").oninput=renderProducts;$("#categoryFilter").onchange=renderProducts;
document.querySelectorAll("[data-category]").forEach(b=>b.onclick=()=>{$("#categoryFilter").value=b.dataset.category;renderProducts();$("#products").scrollIntoView({behavior:"smooth"})});
$("#menuToggle").onclick=()=>$(".desktop-nav").classList.toggle("open");
$("#searchToggle").onclick=()=>{$("#productSearch").focus();$("#products").scrollIntoView({behavior:"smooth"})};
$("#year").textContent=new Date().getFullYear();
const links={whatsappLink:cfg.WHATSAPP_NUMBER?`https://wa.me/${cfg.WHATSAPP_NUMBER}`:"#",facebookLink:cfg.FACEBOOK_URL||"#",instagramLink:cfg.INSTAGRAM_URL||"#",youtubeLink:cfg.YOUTUBE_URL||"#"};Object.entries(links).forEach(([id,url])=>$("#"+id).href=url);
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add("visible");observer.unobserve(e.target)}}),{threshold:.12});document.querySelectorAll(".reveal").forEach(el=>observer.observe(el));
loadProducts();
