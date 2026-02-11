### {{tableName}}

**Purpose:** {{purpose}}

```sql
CREATE TABLE {{tableName}} (
{{#columns}}
  {{name}} {{type}}{{#primaryKey}} PRIMARY KEY{{/primaryKey}}{{#default}} DEFAULT {{default}}{{/default}},
{{/columns}}
);
```

**Indexes:**
{{#indexes}}
- `{{name}}` on `{{column}}` - {{purpose}}
{{/indexes}}

**Foreign Keys:**
{{#foreignKeys}}
- `{{column}}` -> `{{referencesTable}}({{referencesColumn}})`
{{/foreignKeys}}
