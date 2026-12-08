(function_declaration name: (_) @name) @definition.function
(function_signature name: (_) @name) @definition.function
(struct_declaration name: (_) @name) @definition.class
(enum_declaration name: (_) @name) @definition.class
(trait_declaration name: (_) @name) @definition.class
(distinct_type_declaration name: (_) @name) @definition.class
(type_alias_declaration name: (_) @name) @definition.class
(source_file (variable_declaration kind: "const" pattern: (identifier) @name) @definition.constant)
(call_expression function: (identifier) @name) @reference.call
(call_expression function: (member_expression property: (_) @name)) @reference.call
