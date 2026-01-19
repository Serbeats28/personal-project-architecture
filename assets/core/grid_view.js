define([], function(){
    function grid(config){
        if(!config) config = {}

        this.moduleName = config.moduleName
        this.accessKey = config.accessKey
        this.view = config.view
        this.content = config.content
        this.user_access = config.config_view
    }

    grid.prototype.baseClass = function(){
        let self = this
        let pager = 0
        let totalPages = 0
        let isLoadAll = false
        let isRenderTable = false

        const generatorIds = function(){
            return Math.floor(100000 + Math.random() * 900000)
        }

        let gridLayout = {
            ids: {
                selectIds: 'select-id-' + generatorIds() ,
                buttonGo: 'buttonGo-' + generatorIds(),
                masterTable: 'masterTable-'+ generatorIds(),
                tableFooter: 'tableFooter-' + generatorIds(),
                toolbarIds: {
                    newButton: 'newButton-' + generatorIds(),
                    openButton: 'openButton-'+ generatorIds()
                }
            },
            userAllAccess: {},
            parameterContainer: function() {
                let divContainer = document.createElement("div")
                divContainer.id = "parameterContainer"
                divContainer.classList.add("container-fluid")
                divContainer.style.backgroundColor = "rgba(0 0 0 / 5%)"
                divContainer.style.padding = "5px"
                divContainer.style.height = "50px"
                // divContainer.style.borderBottom = "3px solid rgba(73, 80, 87, 0.24)"
                let arrFilter = this.userAllAccess.user_filter
                let params = []
                
                
                let inputContainer = document.createElement("div");
                inputContainer.classList.add('d-flex', 'align-items-center', 'flex-wrap', 'gap-2') // Add flex-wrap for better responsiveness
            
                arrFilter.forEach(element => {
                    let wrapper = document.createElement('div')
                    wrapper.classList.add('d-flex', 'align-items-center', 'me-2')
                    wrapper.style.display = `${element.vissible ? "block" : 'none'}`
                    wrapper.style.fontSize = "12px"
                    let label = document.createElement("label")
                    label.classList.add("fw-bold")
                    label.textContent = element.caption + " :"
                    label.style.width = `${element.width}px`
                    
                    let select = document.createElement("select")
                    select.classList.add("form-control")
                    select.id = `${this.ids.selectIds}`
                    select.setAttribute("name", element.name)
                    select.style.width = `${element.inputWidth}px`
                    
                    element.look_source.forEach(data =>{
                        let option = document.createElement("option")
                        option.value = data.id
                        option.textContent = data.value
                        if(data.id == element.default_value.id) option.selected = true
                        select.appendChild(option)
                    })

                    wrapper.append(label)
                    wrapper.append(select)
                    inputContainer.append(wrapper)

                    
                    let selectElement = wrapper.querySelector(`#${this.ids.selectIds}`)
                    params.push({name: element.name, value: selectElement.value})

                    selectElement.addEventListener('change', function(){
                        const updateVal = selectElement.value

                        const paramIndex = params.findIndex(param => param.name === selectElement.name)
                        params[paramIndex].value =  updateVal
                        
                    })
                })

                
                let btnGoContainer = document.createElement("div")
                btnGoContainer.classList.add('d-flex', 'align-items-center')
                btnGoContainer.style.marginLeft = "-10px"
                let btnGo = document.createElement("button")
                btnGo.classList.add("btn","btn-primary")
                btnGo.id = this.ids.buttonGo
                btnGo.innerHTML = "Go"
                btnGo.onclick = () =>{
                    let paramValues = this.parameter(params)
                    showWaitBox()
                    this.loadGrid(self.accessKey, paramValues)
                }

                btnGoContainer.append(btnGo)
                inputContainer.append(btnGoContainer)

                // Append the input container to the main container
                divContainer.append(inputContainer)
                
                return divContainer
            },
            parameter: function(parameters){
                if(parameters == undefined) return
                let params = {}
            
                for(let i = 0; i < parameters.length; i++){
                    params[parameters[i]["name"]] = parameters[i]["value"]
                }
                
                return params
            },
            titleContainer: function(){
                let container = document.createElement('div')
                container.id = "titleContainer"
                container.classList.add("container-fluid")
                container.style.backgroundColor = "#b02a37"

                let title = document.createElement("div")
                title.classList.add("p-2")
                
                let span = document.createElement("span")
                span.style.fontSize = "20px"
                span.classList.add("text-white")
                span.innerHTML = self.moduleName
                title.append(span)
                container.append(title)
                return container
            },
            toolbarContainer: function(){
                let toolsContainer = document.createElement("div")
                toolsContainer.classList.add("container-fluid")
                toolsContainer.style.backgroundColor = "rgb(176, 42, 55)"
                toolsContainer.style.color = "white"
                toolsContainer.style.height = "40px"
                let arrFilter = this.userAllAccess.user_action_access
                let btnAccessArr = []

                let iconArr = [
                    {id: 0, description: 'Refresh', icon: 'fa-solid fa-rotate'},
                    {id: this.ids.toolbarIds.openButton, description: 'Open', icon: 'fa-solid fa-folder-open',},
                    {id: this.ids.toolbarIds.newButton, description: 'New', icon: 'fa-solid fa-plus'},
                    {id: 'Edit', description: 'Edit', icon: 'fa-solid fa-pen-to-square'},
                    {id: 'Delete', description: 'Delete', icon: 'fa-solid fa-trash'},
                    {id: 'Import', description: 'Import', icon: 'fa-solid fa-file-import'},
                    {id: 'Export', description: 'Export', icon: 'fa-solid fa-file-import'}
                ]

                let refreshIcon = iconArr.find(item => item.id === 0)
                btnAccessArr.push(refreshIcon)
                
                for(const btn of arrFilter){
                    if(btn.id == 0) continue
                    let arr = iconArr.find(item => item.description == btn.description)
                    let updateArr = {...arr}
                    updateArr.openAccessKey = btn.access
                    updateArr.action = btn.code
                    btnAccessArr.push(updateArr)
                }
                
                let buttonContainer = document.createElement("div")
                buttonContainer.style.padding = "2px 0px 2px 0px"
                buttonContainer.classList.add('row')
                buttonContainer.style.height = "100%"

                btnAccessArr.forEach(element=>{
                    let colAuto = document.createElement("div")
                    colAuto.classList.add("col-auto")
                    colAuto.style.marginRight = "-10px"

                    let button = document.createElement("button")
                    button.classList.add("btn", "text-white")
                    button.id = element.id

                    button.style.height = "100%"
                    button.innerHTML = `<i class="${element.icon}"></i> ${element.description}`
                    button.style.fontSize = "10px"
                    button.style.padding = "5px 10px"
                    button.setAttribute('btn-access-name', element.openAccessKey ? element.openAccessKey : '')
                    button.setAttribute('btn-access-action', element.openAccessKey ? element.action : '')
                    colAuto.append(button)

                    buttonContainer.append(colAuto)
                })

                let parentContainerSearch = document.createElement("div")
                parentContainerSearch.classList = "col-auto d-md-inline-block form-inline ms-auto me-0 me-md-3 my-2 my-md-0"

                let inputContainer = document.createElement("div")
                inputContainer.classList.add("input-group", "w-100")
                inputContainer.style.paddingTop = ".25rem"
                // inputContainer.style.left = "750px"

                let searchIcon = document.createElement("span");
                searchIcon.classList.add("input-group-text");
                searchIcon.innerHTML = `<i class="fa fa-search"></i>`

                let searchInput = document.createElement("input");
                searchInput.type = "text";
                searchInput.classList.add("form-control");
                searchInput.placeholder = "Search...";
                searchInput.style.marginLeft = "auto";
                searchInput.style.fontSize = "12px";
                searchInput.style.height = "100%";
                searchInput.style.width = "250px"

                inputContainer.append(searchInput)
                inputContainer.append(searchIcon)
                parentContainerSearch.append(inputContainer)

                
                buttonContainer.append(parentContainerSearch)
                toolsContainer.append(buttonContainer)
                return toolsContainer
            },
            tableContainer: function(){
                let tableContainer = document.createElement('div')
                tableContainer.classList.add("container-fluid")
                tableContainer.id = "gridViewTableContainer"
                tableContainer.style.padding = "0"
                let columns = this.userAllAccess.col_data
                let isEnableCheckbox = this.userAllAccess.is_enable_check_box
                let isEnableFooter = this.userAllAccess.is_enable_footer

                let table = document.createElement("table")
                table.classList.add("table", "table-hover")
                table.style = 
                table.id = this.ids.masterTable
                table.style.width = "100%"
                let thead = document.createElement('thead')
                thead.style.backgroundColor = "whitesmoke"
                let tr = document.createElement('tr')
                
                if(isEnableCheckbox) {
                    let checkboxTh = document.createElement("th")
                    checkboxTh.scope = "col";
                    checkboxTh.style.width = "30px"
                    checkboxTh.style.borderRight = "1px solid #ccc";
                    checkboxTh.style.textAlign = "center"
                    let headerCheckbox = document.createElement("input")
                    headerCheckbox.type = "checkbox"

                    checkboxTh.append(headerCheckbox);
                    tr.append(checkboxTh)
                }

                columns.forEach(item =>{
                    let th = document.createElement("th")
                    th.scope = item.scope
                    th.setAttribute("name", item.name)
                    th.style.width = `${item.width}px`
                    th.style.borderRight = "1px solid #ccc"
                    th.style.fontSize = "13px"
                    th.style.color = "#212529"
                    th.style.fontWeight = "100"
                    th.style.display = `${item.visible ? '' : 'none'}`
                    th.innerText = item.headerText
        
                    tr.append(th);
                })

                thead.append(tr)
                table.append(thead)
                tableContainer.append(table)

                let tbody = document.createElement('tbody')
                table.append(tbody)

                
                if(isEnableFooter){
                    let tfooter = document.createElement('tfoot')
                    tfooter.id = this.ids.tableFooter
                    let footerTr = document.createElement("tr")
                    tfooter.style.height = `25px`
                    tfooter.style.backgroundColor = 'whitesmoke'

                    if(isEnableCheckbox){
                        let footerCheckboxTd = document.createElement("td")
                        footerCheckboxTd.style.textAlign = "center"
                        footerCheckboxTd.style.borderRight = "1px solid #ccc"
                        footerTr.append(footerCheckboxTd)
                    }

                    columns.forEach((item) =>{
                        let td = document.createElement("td")
                        td.style.borderRight = "1px solid #ccc"
                        td.style.fontSize = "13px"
                        td.style.color = "#212529"
                        td.style.fontWeight = "100"
                        td.style.display = `${item.visible ? '' : 'none'}`
                        if(item.footer_count) td.setAttribute('data-name',item.footer_count)
                    
                        footerTr.append(td)
                    })

                    tfooter.append(footerTr)
                    table.append(tfooter)
                }
                
                return tableContainer
            },
            observer: function () {
                let gridTable = document.querySelector(`#${this.ids.masterTable}`)
                let headerCheckbox = gridTable.querySelector("thead input[type='checkbox']")
                let tbody = gridTable.querySelector("tbody")
                
                // Function to update the row checkboxes based on the header checkbox
                function updateRowCheckboxes() {
                    let tRows = tbody.querySelectorAll("tr")
                    tRows.forEach(tr => {
                        let checkboxBody = tr.querySelector('input[type="checkbox"]')
                        if (checkboxBody) {
                            checkboxBody.checked = headerCheckbox.checked
                            tr.style.backgroundColor = headerCheckbox.checked ? "rgb(231, 163, 81)" : ""
                            let td = tr.querySelectorAll('td')
                            td.forEach(td => {
                                td.style.color = headerCheckbox.checked ? 'white' : ''
                            })
                        }
                    })
                }
            
                // Function to update the header checkbox state based on the row checkboxes
                function updateHeaderCheckboxState() {
                    let tRows = tbody.querySelectorAll("tr")
                    let totalRows = tRows.length
                    let checkedRows = Array.from(tRows).filter(tr => tr.querySelector("input[type='checkbox']").checked).length
            
                    if (checkedRows === totalRows) {
                        headerCheckbox.checked = true
                        headerCheckbox.indeterminate = false
                    } else if (checkedRows > 0) {
                        headerCheckbox.indeterminate = true
                        headerCheckbox.checked = false
                    } else {
                        headerCheckbox.checked = false
                        headerCheckbox.indeterminate = false
                    }
                    
                    tRows.forEach(tr =>{
                        let checkboxBody = tr.querySelector('input[type="checkbox"]')
                        
                        if(checkboxBody){
                            tr.style.backgroundColor = checkboxBody.checked ? "rgb(231, 163, 81)" : ""
                            let td = tr.querySelectorAll('td')
                            td.forEach(td => {
                                td.style.color = checkboxBody.checked ? 'white' : ''
                            })
                        }
                    })
                }
            
                // Add event listener for header checkbox change
                headerCheckbox.addEventListener('change', function () {
                    updateRowCheckboxes() // Sync row checkboxes with header
                })
            
                // Add event listener for row checkbox change (to update header checkbox)
                tbody.addEventListener('change', function (event) {
                    if (event.target.type === 'checkbox') {
                        updateHeaderCheckboxState() // Update header checkbox state based on row checkboxes
                    }
                })
                
                
                // Observe changes in the table (for dynamically added rows, etc.)
                let observer = new MutationObserver(() => {
                    updateHeaderCheckboxState() // Update header checkbox state after rows are added or removed
                    this.isRender()
                })
                observer.observe(gridTable, { childList: true, subtree: true })
            
                // Initialize header checkbox state based on current rows
                
                updateHeaderCheckboxState()

                
            },
            isRender:function(){
                let gridTable = document.querySelector(`#${this.ids.masterTable}`)
                return gridTable
            },
            loadGrid: function(accessKey, paramValues){
                try {
                    if(paramValues == undefined) paramValues = null
                    if(accessKey == undefined) accessKey = self.accessKey
                    let gridTable = document.querySelector(`#${this.ids.masterTable}`)
                    let tbody = gridTable.querySelector('tbody')
                    let columns = this.userAllAccess.col_data
                    let isEnableCheckbox = this.userAllAccess.is_enable_check_box
                    let tfooter = document.querySelector(`#${this.ids.tableFooter}`)
                    let isEnableFooterTable = this.userAllAccess.is_enable_footer
                    let selfView = this

                    let pms_obj = {
                        access_key: accessKey,
                        param_values: paramValues,
                        pager: pager, 
                        is_load_all: isLoadAll
                    }

                    showWaitBox('loading data...')
                    webix.ajax().post('load_grid_data', pms_obj, {
                        success: function(text, data){
                            let resp = data.json()
                            if(resp["error_message"].length > 0){
                                errorMessageBox(resp["error_message"])
                                closeWaitBox()
                            }
                            tbody.innerHTML = ''

                            if(resp['record'].length == 0){
                                tbody.innerHTML = ''
                                totalPages = resp['total_page']
                                pager = resp['page']

                                if(isEnableFooterTable){
                                    let footerName = tfooter.querySelectorAll('td[data-name]')
                                    
                                    footerName.forEach(footer=>{
                                        footer.innerHTML = ''
                                        footer.innerHTML = `Total Records: 0`
                                    })
                                }

                                closeWaitBox()
                                return
                            }

                            selfView.loadDataGrid(resp['record'],gridTable, columns, tbody, isEnableCheckbox, isEnableFooterTable, tfooter)
                            totalPages = resp["total_page"]
                            pager = resp["page"]
                            isRenderTable = true
                            closeWaitBox()
                        },
                        error: function(){
                            errorMessageBox('Error loading')
                            closeWaitBox()
                        }
                    })
                } catch (err) {
                    console.log(err)
                }
            },
            loadDataGrid: function(record,gridTable, columns, tbody, isEnableCheckbox, isEnableFooterTable, tfooter){
                try {
                    record.forEach(item =>{
                        let tr = document.createElement('tr')
                        if (isEnableCheckbox){
                            let td = document.createElement("td")
                            td.style.textAlign = "center"
                            td.style.borderRight = "1px solid #ccc"
                            let rowCheckbox = document.createElement("input")
                            rowCheckbox.type = "checkbox"
                            td.append(rowCheckbox)
                            tr.append(td)
                        }

                        columns.forEach(col =>{
                            let td = document.createElement("td")
                            if(!col.visible) td.style.display = 'none'
                            td.style.fontSize = "12px"
                            td.style.fontWeight = "100"
                            td.style.color = "#212529"
                            td.innerText = item[col.name] || '' // Use item.name to get corresponding data
                            td.style.borderRight = "1px solid #ccc"
                            td.setAttribute('name', col.name)
                            tr.append(td)
                        })
                        tbody.append(tr)

                        if(isEnableFooterTable){
                            let footerName = tfooter.querySelectorAll('td[data-name]')
                            
                            footerName.forEach(footer=>{
                                footer.innerHTML = ''
                                footer.innerHTML = `Total Records: ${item.js_total_rows}`
                            })
                        }
                        tr.addEventListener("dblclick", function(e){
                            let clickedRow = e.target.closest("tr")
                            let clickedCell = event.target.closest("td")
                            
                            if(clickedCell && clickedRow){
                                let columnIndex = Array.from(clickedRow.children).indexOf(clickedCell)
                                let headerCell = gridTable.querySelector(`thead th:nth-child(${columnIndex + 1})`)

                                console.log({clickedCell, columnIndex})
                            }
                        })
                    })
                } catch (error) {
                    console.log(error)
                }
            },
            loadDynmicGrid: function(){

            },
            container: function(){
                let content = self.content
                let parentContainer = document.createElement("div")
                parentContainer.id = "parentContainer"

                for(const user_access of self.user_access){
                    for(const [key, val] of Object.entries(user_access)){
                        this.userAllAccess[key] = val
                    }
                }
                parentContainer.append(this.titleContainer())
                parentContainer.append(this.parameterContainer())
                parentContainer.append(this.toolbarContainer())
                parentContainer.append(this.tableContainer())
                
                content.appendChild(parentContainer)
                this.init()
                return
            },
            openButton:function(){
                let self = this
                let openButton = document.querySelector(`#${this.ids.toolbarIds.openButton}`)
                openButton.addEventListener('click', function(){
                    let accessKey = this.getAttribute('btn-access-name')
                    let action = this.getAttribute('btn-access-action')
                    
                    let tbodyRow = document.querySelector(`#${self.ids.masterTable} tbody input[type='checkbox']:checked`)

                    if(!tbodyRow) return

                    let row = tbodyRow.closest('tr')
                    let tdElements = row.querySelectorAll('td')
                    let recordId = {}
                    let Id 
                    
                    tdElements.forEach(td =>{
                        let attributeName = td.getAttribute('name')
                        if(attributeName == 'Id'){
                            Id = parseInt(td.textContent)
                            recordId[attributeName] = parseInt(td.textContent)
                        }
                    })

                
                    let formConfig = {
                        view: self.userAllAccess.form_access.open_form,
                        Id: Id,
                        recordId: recordId,
                        accessKey: accessKey,
                        action: action
                    }
                    showWaitBox('Loading data....')
                    loadMasterform(formConfig)
                })
            },
            newButton: function(){
                let self = this
                let newButton = document.querySelector(`#${this.ids.toolbarIds.newButton}`)

                newButton.addEventListener("click", function(){
                    let accessKey = this.getAttribute('btn-access-name')
                    let action = this.getAttribute('btn-access-action')
                    
                    let formConfig = {
                        view: self.userAllAccess.form_access.new_form,
                        Id: 0,
                        recordId: 0,
                        accessKey: accessKey,
                        action: action
                    }

                    showWaitBox('Loading data....')
                    loadMasterform(formConfig)
                })
            },
            init: function(){
                this.loadGrid()
                this.observer()
                this.openButton()
                this.newButton()
            },
            getUI: function(){
                this.container()
                closeWaitBox()
            }
        }

        return gridLayout
    }

    grid.prototype.getUI = function(){
        return this.baseClass().getUI()
    }

    return grid
})