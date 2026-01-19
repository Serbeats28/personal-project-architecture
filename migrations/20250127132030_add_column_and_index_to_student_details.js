/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.table('student_details', (table) => {
        // Add the new column
        table.integer('user_id').references() // Add the column

        // Create an index on the new column
        table.index('student_number', 'student_number'); // Add index on the new column
    })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.table('student_details', (table) => {
        // Drop index
        table.dropIndex('student_number', 'student_number');
        
        // Drop column
        table.dropColumn('user_id');
    })
};
