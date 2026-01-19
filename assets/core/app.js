define(['core/loader'], function(view){
    function App(config){
        this._config = config;
    }
    
    App.prototype.baseClass = function(){
        let self = this
        const XMLhttpRequest = function(url, object = {}){
            try {
                return new Promise((resolve, reject)=>{
                    webix.ajax().post(url,object,{
                        success: function(text, data){
                            let response = data.json()
                            resolve(response)
                        },
                        error: function(){
                            closeWaitBox()
                            reject()
                        }
                    })
                })
            } 
            catch (err) {
                console.log(err)
            }
        }
        let layout = {
            sideMenu: function(data) {
                try {
                    const sidebarItems = data.map(item => `
                        <li class="mb-1 ${item.data !== undefined ? "dropdown-item" : ""}">
                            <span class="text-decoration-none text-white ${item.data !== undefined ? "dropdown-toggle-item dropdown-toggle" : "sidebar-link"}"
                            ${item.data === undefined ? 'data-attribute-view="' + item.view + '"' : ''} data-attribute-access="${item.access}" 
                            ${item.data === undefined ? 'data-attribute-name="' + item.value + '"' : ''}
                            >${item.description} ${item.data !== undefined ? `</span>${this.subMenu(item.data, item.value)}` : ""}</span>
                        </li>
                    `).join("")
                    return `
                    <div class="container-fluid" id="parent">
                        <div class="row flex-nowrap">
                            <div class="col-auto col-md-3 col-xl-2 px-sm-2 px-0 bg-dark collapsed" id="side-bar-menu">
                                <div class="d-flex flex-column align-items-center align-items-sm-start px-3 pt-2 text-white min-vh-100">
                                    <ul class="mt-4 nav nav-pills flex-column mb-sm-auto mb-0 align-items-center align-items-sm-start" id="menu">
                                        ${sidebarItems}
                                    </ul>
                                </div>
                            </div>

                            <div class="col p-0 m-0">
                                <div id="content">
                                    <!-- Content will be dynamically loaded here -->
                                </div>
                            </div>
                        </div>
                    </div>
                    `
                } 
                catch (err) {
                    errorMessageBox(err.messagae)
                    closeWaitBox()
                }
            },
            subMenu: function(subdata, parent){
                const submenu = subdata.map(item => `
                    <li><span class="text-white sub-item sidebar-link" data-attribute-access="${item.access}" data-attribute-view="${item.view}" 
                    data-attribute-name="${parent} > ${item.value}">
                    ${item.description}</span></li>
                `).join('')

                let ul = `<ul class="sub-menu">${submenu}</ul>`
                return ul
            },
            navigationBar: function(){
                return `
                <nav class="sb-topnav navbar navbar-expand navbar-dark bg-primary custom-nav">
                    <span class="navbar-brand ps-3">
                        <i class="fa-solid fa-bars" id="icon" onclick="toggleIcon()"></i>
                    </span>
                
                    <form class="d-none d-md-inline-block form-inline ms-auto me-0 me-md-3 my-2 my-md-0">
                        <div class="input-group">
                            <input class="form-control" type="text" placeholder="Search for..." aria-label="Search for..." aria-describedby="btnNavbarSearch" />
                            <button class="btn btn-secondary" id="btnNavbarSearch" type="button">
                                <i class="fa-solid fa-magnifying-glass"></i>
                            </button>
                        </div>
                    </form>
                    <ul class="navbar-nav ms-auto ms-md-0 me-3 me-lg-4">
                        <li class="nav-item dropdown">
                            <a class="nav-link dropdown-toggle" id="navbarDropdown" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                                <span class="fw-bold">${self._config.appName}</span>
                            </a>
                            <ul class="dropdown-menu dropdown-menu-end" aria-labelledby="navbarDropdown">
                                <li><a class="dropdown-item" href="#!">Settings</a></li>
                                <li><hr class="dropdown-divider" /></li>
                                <li><span class="dropdown-item" href="#!" onclick="handleLogout()">Logout</span></li>
                            </ul>
                        </li>
                    </ul>
                </nav>`
            },
            container: async function(){
                showWaitBox('Getting menu preferences..')
                let url = '/views/get_json'
                let response = await XMLhttpRequest(url)
                if(response["error_message"].length > 0) {
                    console.log("error backend")
                    return
                }

                if(response["menu"].length === 0) {
                    errorMessageBox("Error loading")
                    return
                }

                let container = document.createElement("div")
                container.classList = "container-fluid"
                container.innerHTML = this.navigationBar(response["user_name"]) + this.sideMenu(response["menu"])
                document.querySelector("#app").innerHTML= container.innerHTML
                this.sidebarItems()
                closeWaitBox()
                return 
            },
            sidebarItems: function(){
                const menuItems = document.querySelectorAll('#menu .dropdown-item > .dropdown-toggle-item')
                menuItems.forEach(btnMenu =>{
                    btnMenu.addEventListener("click",function(){
                        const parentLi = this.parentNode
                        const submenu = parentLi.querySelector('.sub-menu')

                        if(submenu){
                            const isActive = submenu.classList.contains('active')
                            document.querySelectorAll('.sub-menu.active').forEach(activeMenu => {
                                activeMenu.classList.remove('active')
                                activeMenu.style.maxHeight = null
                            })


                            if(isActive){
                                submenu.classList.remove('active')
                                submenu.style.maxHeight = null
                            }
                            else{
                                submenu.classList.add('active')
                                submenu.style.maxHeight = submenu.scrollHeight + 'px'
                            }
                        }
                    })
                })
                const sidebar = document.querySelectorAll(".sidebar-link")
                let moduleNameLastSelected = null 

                sidebar.forEach(btn =>{
                    btn.addEventListener("click", function(){
                        if(moduleNameLastSelected === this.getAttribute("data-attribute-name")) {
                            let sideBarMenu = document.querySelector('#side-bar-menu')
                            sideBarMenu.classList.toggle('collapsed')

                            if(sideBarMenu.classList.contains('collapsed')){
                                icon.classList.remove('fa-xmark');
                                icon.classList.add('bi-list');
                                let sidebarDropdownMenus = document.querySelector('.sub-menu')
                                if(sidebarDropdownMenus.classList.contains('active')){
                                    sidebarDropdownMenus.classList.remove('active')
                                    sidebarDropdownMenus.style.maxHeight = null
                                }
                            }

                            return 
                        } 

                        const view_module = this.getAttribute("data-attribute-view")
                        const accessKey = this.getAttribute("data-attribute-access")
                        const moduleName = this.getAttribute("data-attribute-name")
                        const content = document.querySelector("#content")
                        
                        let params = {
                            view: view_module,
                            accessKey: accessKey,
                            moduleName: moduleName,
                            content: content
                        }
                        let sideBarMenu = document.querySelector('#side-bar-menu')
                        sideBarMenu.classList.toggle('collapsed')

                        if(sideBarMenu.classList.contains('collapsed')){
                            icon.classList.remove('fa-xmark');
                            icon.classList.add('bi-list');
                            let sidebarDropdownMenus = document.querySelector('.sub-menu')
                            if(sidebarDropdownMenus.classList.contains('active')){
                                sidebarDropdownMenus.classList.remove('active')
                                sidebarDropdownMenus.style.maxHeight = null
                            }
                        }
                        document.querySelector("#content").innerHTML = ""
                        showWaitBox('Loading...')
                        moduleNameLastSelected = moduleName
                        view.viewLoader(params)
                    })
                })
            },
            getUI: function(){
                return this.container()
            }
        }

        return layout
    }

    App.prototype.getUI = function(){
        return this.baseClass().getUI()
    }
    return App
})