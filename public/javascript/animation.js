// function toggleDropdown(event, element) {
//     console.log('hello')
//     event.preventDefault(); // Prevent the default link behavior
//     const dropdownMenu = element.nextElementSibling; // Get the next sibling (ul.dropdown-menu)
//     if (dropdownMenu) {
//         // Toggle the display of the dropdown menu
//         const isHidden = dropdownMenu.style.display === 'none' || dropdownMenu.style.display === '';
//         dropdownMenu.style.display = isHidden ? 'block' : 'none';
//     }
// }

const toggleIcon = () =>{
    let sideBarMenu = document.querySelector('#side-bar-menu')
    sideBarMenu.classList.toggle('collapsed');

    if (sideBarMenu.classList.contains('collapsed')) {
        icon.classList.remove('fa-xmark');
        icon.classList.add('bi-list'); // Change back to bar icon
        
        let sidebarDropdownMenus = document.querySelector('.sub-menu')
        if(sidebarDropdownMenus.classList.contains('active'))
            sidebarDropdownMenus.classList.remove('active')
            sidebarDropdownMenus.style.maxHeight = null
    } 
    else {
        icon.classList.remove('bi-list');
        icon.classList.add('fa-xmark'); // Change to "X" icon

    }
}


