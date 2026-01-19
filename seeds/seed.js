/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> } 
 */
exports.seed = async function (knex) {
  // Helper function to find or create a record
  const findOrCreate = async (knex, security_key, data) => {
    // Check if the record already exists
    const result = await knex('menu_access_keys')
      .select('id')
      .where('security_key', security_key)
      .first()

    if (result) {
      // Record exists, return the existing id
      return result.id
    } else {
      // Record does not exist, insert and return the new id
      const [id] = await knex('menu_access_keys').insert(data).returning('id')
      return id
    }
  }

  // Check or insert the parent record
  await findOrCreate(knex, 'student_management', {
    security_key: 'student_management',
    code: 'student_management',
    description: 'Student Management',
    active: 1,
  })

  let student_management_parent = await findOrCreate(knex, 'student_details')
  
  if(student_management_parent){
      await findOrCreate(knex, 'student_details.Open',{
        security_key: 'student_details.Open',
        code: 'Open',
        description: 'Open',
        active: 1,
        parent_id: student_management_parent
      })
  }

  let parent_user = await findOrCreate(knex, 'users')

  if(parent_user){
      await findOrCreate(knex, 'users.Open',{
        security_key: 'users.Open',
        code: 'Open',
        description: 'Open',
        active: 1,
        parent_id: parent_user
      })
  }
  
  /* for seed that not use security keys */
  const findOrCreateData = async (knex, table, data) =>{
    try {
      const result = await knex(table).select('id').where('code', data.code).first()
      if(result) return result.id 
  
      const [id] = await knex(table).insert(data).returning('id')
      return id
    } 
    catch (err) {
      console.log("findOrCreateData", err)
    }
  }

  //TODO for using findOrCreateData pass knex first, second table and object last 
  await findOrCreateData(knex, 'sections',{
    code: 'narra',
    name: 'Narra'
  })

  await findOrCreateData(knex, 'sections',{
    code: 'mangoose',
    name: 'Mangoose'
  })
  await findOrCreateData(knex, 'student_year_level',{
    code: 'first_year',
    name: 'First Year'
  })
  await findOrCreateData(knex, 'student_year_level',{
    code: 'second_year',
    name: 'Second Year'
  })
  await findOrCreateData(knex, 'student_year_level',{
    code: 'third_year',
    name: 'Third Year'
  })
  await findOrCreateData(knex, 'student_year_level',{
    code: 'forth_year',
    name: 'Forth Year'
  })
}
