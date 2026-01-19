/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.createTable("student_details", function(table){
        table.increments('id').primary()
        table.string('student_number')
        table.string('first_name')
        table.string('last_name')
        table.integer('year_level_id').references('student_year_level')
        table.integer('section_id').references('sections')
        table.timestamp('created_at')
    })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.dropTable('student_details')
};
