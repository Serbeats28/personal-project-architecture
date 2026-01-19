/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.createTable("user_security_keys", function(table){
        table.increments('id').primary()
        table.integer('user_id').references('users')
        table.integer('security_key_id').references('menu_access_keys')
    })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.dropTable('user_security_keys')
};
