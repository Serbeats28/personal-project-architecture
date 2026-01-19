/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.createTable('menu_access_keys', function(table){
        table.increments('id').primary()

        table.string('security_key').notNullable().unique()
        table.string('code').notNullable()
        table.string('description').notNullable()
        table.boolean('active').defaultTo(true)
        table.integer('parent_id').nullable()
    }) 
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.dropTable('menu_access_keys')
};
