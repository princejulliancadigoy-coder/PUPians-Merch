// --- Products ---
const products = [
    { name: "Maroon Shirt", price: 350, img:"imagesjul/pupshirt1jul.png" },
    { name: "Red Shirt", price: 350, img:"imagesjul/pupshirt2jul.png" },
    { name: "Navy Blue Shirt", price: 400, img:"imagesjul/pupshirt3jul.png" },
    { name: "ID Lace with Case", price: 150, img:"imagesjul/pupidlace1jul.png" },
    { name: "ID Lace only", price: 100, img:"imagesjul/pupidlace2jul.png" },
];

let cart = [];
const discounts = [
    {
        name:"Coupons",
        apply: t=>t*0.90,
        conflicts:["Loyalty","Bulk"]
    },

    {
        name:"Bulk",
        apply: t=>t>=1500?t-500:t,
        conflicts:["Bundles","Loyalty","Coupons"]
    },                                            /*FOR GRAPH Arrowing*/ 
    {
        name:"Bundles",
        apply: t=>t>=1000?t*0.90:t,
        conflicts:["Loyalty","Bulk"]
    },
    {
        name:"Loyalty",
        apply: t=>t-100,
        conflicts:["Coupons","Bulk","Bundles"]
    }
];

// --- Show Products ---
function showProducts() {
    document.getElementById("home-section").style.display = "none";
    document.getElementById("products-section").style.display = "flex";

    const productList = document.getElementById("product-list");
    productList.innerHTML = "";
    products.forEach(p=>{
        const card = document.createElement("div");
        card.className = "product-card";
        card.innerHTML = `
            <img src="${p.img}" alt="${p.name}" onclick="openModal('${p.img}','${p.name}')" onerror="this.src='images/PUPLogo.png'">
            <h3>${p.name}</h3>
            <p>${p.name.includes("Shirt")?"Official PUP Shirt":"Official ID Lace"}</p>
            <div class="price">₱${p.price}</div>
            <button onclick="addToCart('${p.name}',${p.price})">Add to Cart</button>
        `;
        productList.appendChild(card);
    });
}

// --- Show Home ---
function showHome() {
    document.getElementById("products-section").style.display = "none";
    document.getElementById("home-section").style.display = "flex";
}

// --- Search ---
function filterProducts(){
    const input = document.getElementById("search-input").value.toLowerCase();
    const cards = document.getElementsByClassName("product-card");
    Array.from(cards).forEach(card=>{
        const title = card.getElementsByTagName("h3")[0].innerText.toLowerCase();
        card.style.display = title.includes(input) ? "flex":"none";
    });
}

// --- Cart ---
const floatingCart = document.getElementById("floating-cart");
function toggleCart() {
    floatingCart.style.display =
        floatingCart.style.display==="flex" ? "none" : "flex";
    renderCart();
    showVouchers();
}

function addToCart(name, price){
    let item = cart.find(i=>i.name===name);
    if(item) item.quantity++;
    else cart.push({name, price, quantity:1});
    renderCart();
}
function clearCart(){
    cart=[];
    renderCart();
    document.getElementById("result-box").style.display="none";
}
function renderCart(){
    const list = document.getElementById("cart-items");
    const count = document.getElementById("cart-count");
    list.innerHTML = "";
    const totalQty = cart.reduce((sum,i)=>sum+i.quantity,0);
    count.innerText = totalQty;
    if(cart.length===0){
        list.innerHTML='<li class="empty-cart">Cart is empty</li>';
        return;
    }
    cart.forEach(i=>{
        const li=document.createElement("li");
        li.innerHTML=`<span>${i.name} x ${i.quantity}</span><span>₱${(i.price*i.quantity).toFixed(2)}</span>`;
        list.appendChild(li);
    });
}
// --- VOUCHERS CONDITIONS ---
function applySelectedVouchers() {
    if (cart.length === 0) return;

    const checked = [...document.querySelectorAll("#voucher-list input:checked")]
        .map(c => parseInt(c.value));

    let baseTotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
    let price = baseTotal;

    const msg = document.getElementById("voucher-message");

    // --- CONFLICT CHECK ---
    for (let i of checked) {
        for (let j of checked) {
            if (i !== j && discounts[i].conflicts.includes(discounts[j].name)) {
                msg.style.color = "red";
                msg.innerText = "❌ Combination voucher is INVALID";
                return;
            }
        }
    }

    // --- CONDITION CHECK ---
    for (let i of checked) {
        const d = discounts[i];

        if (d.name === "Loyalty" && baseTotal < 500) {
            msg.style.color = "red";
            msg.innerText = "❌ Loyalty requires ₱500 minimum purchase";
            return;
        }

        if (d.name === "Bulk" && baseTotal < 1500) {
            msg.style.color = "red";
            msg.innerText = "❌ Bulk requires ₱1500 minimum purchase";
            return;
        }

        if (d.name === "Bundles" && baseTotal < 1000) {
            msg.style.color = "red";
            msg.innerText = "❌ Bundles requires ₱1000 minimum purchase";
            return;
        }
    }

    // --- APPLY DISCOUNTS ---
    checked.forEach(i => {
        price = discounts[i].apply(price);
    });

    msg.style.color = "green";
    msg.innerText = `✅ Final Price: ₱${price.toFixed(2)}`;

    document.getElementById("orig-price").innerText = "₱" + baseTotal.toFixed(2);
    document.getElementById("final-price").innerText = "₱" + price.toFixed(2);
}

// --- OFFER BEST DISCOUNT ---
function applyBestVoucher() {
    let baseTotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
    const n = discounts.length;

    let bestPrice = baseTotal;
    let bestCombo = [];

    for (let mask = 0; mask < (1 << n); mask++) {
        let valid = true;
        let price = baseTotal;
        let combo = [];

        for (let i = 0; i < n; i++) {
            if (!(mask & (1 << i))) continue;

            const d = discounts[i];

            // Conflict check
            for (let j = 0; j < n; j++) {
                if ((mask & (1 << j)) && d.conflicts.includes(discounts[j].name)) {
                    valid = false;
                    break;
                }
            }

            // Condition check
            if (
                (d.name === "Loyalty" && baseTotal < 500) ||
                (d.name === "Bulk" && baseTotal < 1500) ||
                (d.name === "Bundles" && baseTotal < 1000)
            ) {
                valid = false;
                break;
            }

            combo.push(d.name);
            price = d.apply(price);
        }

        if (valid && price < bestPrice) {
            bestPrice = price;
            bestCombo = combo;
        }
    }

    const msg = document.getElementById("voucher-message");
    msg.style.color = "green";
    msg.innerText = `🏆 Best Voucher: ${bestCombo.join(", ") || "None"} → ₱${bestPrice.toFixed(2)}`;

    document.getElementById("orig-price").innerText = "₱" + baseTotal.toFixed(2);
    document.getElementById("final-price").innerText = "₱" + bestPrice.toFixed(2);
}



// --- Checkout DP ---
function checkoutDP() {
    if(cart.length===0){ alert("Cart is empty!"); return; }

    let baseTotal = cart.reduce((sum,i)=>sum+i.price*i.quantity,0);
    const n = discounts.length;

    const conflictMask = discounts.map((d,i)=>{
        let mask = 0;                                                      //Dynamic Programming
        d.conflicts.forEach(c=>{
            const idx = discounts.findIndex(x=>x.name===c);
            if(idx!==-1) mask |= (1<<idx);
        });
        return mask;
    });

    let bestPrice = baseTotal;
    let bestCombo = [];

    for(let mask=0; mask<(1<<n); mask++){
        let valid = true;
        for(let i=0;i<n;i++){
            if(!(mask & (1<<i))) continue;
            if((mask & conflictMask[i]) !== 0){
                valid=false;
                break;
            }
        }
        if(!valid) continue;

        let price = baseTotal;
        for(let i=0;i<n;i++){
            if(mask & (1<<i)) price = discounts[i].apply(price);
        }

        if(price<bestPrice){
            bestPrice = price;
            bestCombo = [];
            for(let i=0;i<n;i++){
                if(mask & (1<<i)) bestCombo.push(discounts[i]);
            }
        }
    }

    document.getElementById("result-box").style.display="block";
    document.getElementById("orig-price").innerText="₱"+baseTotal.toFixed(2);
    document.getElementById("best-discount").innerText=bestCombo.length?bestCombo.map(d=>d.name).join(", "):"None";
    document.getElementById("final-price").innerText="₱"+bestPrice.toFixed(2);
}

// --- Discount Graph ---
function drawDiscountGraph() {
    const elements = [];
    discounts.forEach(d=>elements.push({ data: { id: d.name, label: d.name } }));
    discounts.forEach(d=>{
        d.conflicts.forEach(c=>{
            elements.push({ data: { source: d.name, target: c, label: "conflict" } });
        });
    });

    cytoscape({
        container: document.getElementById('discount-graph'),                  /*FOR GRAPH*/ 
        elements: elements,
        style: [
            { selector: 'node', style: { 'content': 'data(label)', 'background-color': '#800000', 'color':'#FFD700', 'text-valign':'center', 'text-halign':'center', 'font-weight':'bold', 'width': 60, 'height': 60 } },
            { selector: 'edge', style: { 'line-color': '#FF0000', 'width': 2, 'curve-style': 'bezier', 'target-arrow-shape': 'triangle', 'target-arrow-color':'#FF0000' } }
        ],
        layout: { name: 'circle' }
    });
}
function showVouchers() {
    const list = document.getElementById("voucher-list");
    list.innerHTML = "";

    discounts.forEach((d, i) => {
        let description = "";

        if (d.name === "Coupons") {
            description = " (10% OFF)";
        }
        else if (d.name === "Loyalty") {
            description = " (₱100 OFF – min ₱500)";
        }
        else if (d.name === "Bundles") {
            description = " (10% OFF – min ₱1000)";
        }
        else if (d.name === "Bulk") {
            description = " (₱500 OFF – min ₱1500)";
        }

        list.innerHTML += `
            <label class="voucher-item">
                <input type="checkbox" value="${i}">
                <b>${d.name}</b> ${description}
            </label><br>
        `;
    });
}



// --- Modal with zoom + drag + original resolution ---
let zoomLevel = 1;
let isDragging = false, startX, startY, scrollLeft, scrollTop;
const modal = document.getElementById("image-modal");
const modalImg = document.getElementById("modal-img");
const modalContainer = modalImg.parentElement;

function openModal(imgSrc,name){
    modal.style.display = "block";
    modalImg.src = imgSrc;
    zoomLevel = 1;
    modalImg.style.transform = "scale(1)";
    modalImg.style.cursor = "zoom-in";
    modalContainer.scrollLeft=0;
    modalContainer.scrollTop=0;

    // Mouse move for zoom origin
    modalContainer.onmousemove = function(e){
        if(isDragging && zoomLevel>1) return;
        const rect = modalImg.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        modalImg.style.transformOrigin = `${(x/rect.width)*100}% ${(y/rect.height)*100}%`;
        modalImg.style.transform = `scale(${zoomLevel})`;
    }

    // Wheel zoom
    modalContainer.onwheel = function(e){
        e.preventDefault();
        zoomLevel += e.deltaY<0?0.1:-0.1;
        zoomLevel=Math.min(Math.max(zoomLevel,1),1000);
        modalImg.style.transform = `scale(${zoomLevel})`;
        modalImg.style.cursor = zoomLevel>1?"grab":"zoom-in";
    }

    // Drag
    modalContainer.onmousedown=function(e){
        if(zoomLevel<=1) return;
        isDragging=true;
        startX=e.pageX-modalContainer.offsetLeft;
        startY=e.pageY-modalContainer.offsetTop;
        scrollLeft=modalContainer.scrollLeft;
        scrollTop=modalContainer.scrollTop;
        modalImg.style.cursor="grabbing";
    }
    modalContainer.onmouseup=function(){ isDragging=false; modalImg.style.cursor=zoomLevel>1?"grab":"zoom-in"; }
    modalContainer.onmouseleave=function(){ isDragging=false; }
    modalContainer.onmousemove=function(e){
        if(!isDragging) return;
        e.preventDefault();
        const x=e.pageX-startX;
        const y=e.pageY-startY;
        modalContainer.scrollLeft=scrollLeft-x;
        modalContainer.scrollTop=scrollTop-y;
    }
}

function closeModal(){ modal.style.display="none"; }

// --- Init ---
showHome();
drawDiscountGraph();

function placeOrder() {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    const finalPrice = document.getElementById("final-price").innerText;
    const origPrice = document.getElementById("orig-price").innerText;

    const status = document.getElementById("order-status");

    // If user never applied vouchers
    if (finalPrice === "₱0.00") {
        status.style.color = "orange";
        status.innerText = "⚠ Please apply voucher or best voucher before checkout.";
        return;
    }

    // SUCCESS
    status.style.color = "green";
    status.innerHTML = `
        ✅ Order Successful!<br>
        Original Price: ${origPrice}<br>
        Final Price Paid: ${finalPrice}<br>
        Thank you for shopping at <b>PUPians Merch</b>!
    `;

    // Clear everything after purchase
    cart = [];
    renderCart();

    document.getElementById("voucher-list").innerHTML = "";
    document.getElementById("voucher-message").innerText = "";
    document.getElementById("final-price").innerText = "₱0.00";
    document.getElementById("orig-price").innerText = "₱0.00";

    // Optional: auto-close cart after 2 seconds
    setTimeout(() => {
        floatingCart.style.display = "none";
        status.innerText = "";
    }, 2500);
}
