/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.createTable("student_year_level", function(table){
        table.increments('id').primary()
        table.string('code')
        table.string('name')
        table.timestamp('created_at')
    })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.dropTable('student_year_level')
};
