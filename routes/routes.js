const express = require('express');
const router = express.Router();
const viewController = require("../controller/viewController")
const studentController = require("../controller/studentController")


router.get('/views/index', viewController.getIndex)
router.post('/views/get_json', viewController.getMenu)
router.get('/views/getting_credentials', viewController.getUserDetail)
router.post('/views/grid_view_config', viewController.getViewConfig)
router.post('/views/load_grid_data', viewController.loadGridData)

router.post('/student/data_by_id', studentController.dataById)
router.post('/student/get_look_ups', studentController.getLookUp)
module.exports = router