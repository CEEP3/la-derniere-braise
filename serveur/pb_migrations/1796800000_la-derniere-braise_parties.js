/// <reference path="../pb_data/types.d.ts" />
// La Dernière Braise : une partie par compte joueur du studio. Chacun ne voit et ne touche que la sienne.
// `marque` change à chaque envoi : pour remplacer une partie, il faut citer la marque qu'on a lue (?marque=…),
// si bien que deux appareils ne s'écrasent jamais l'un l'autre sans le savoir.
migrate((app) => {
  const users = app.findCollectionByNameOrId("users");
  app.save(new Collection({
    type: "base", name: "braise_parties",
    listRule: "user = @request.auth.id", viewRule: "user = @request.auth.id",
    createRule: "@request.auth.id != '' && @request.body.user = @request.auth.id",
    updateRule: "user = @request.auth.id && marque = @request.query.marque && @request.body.user:isset = false",
    deleteRule: "user = @request.auth.id",
    fields: [
      { name: "user", type: "relation", required: true, collectionId: users.id, maxSelect: 1, cascadeDelete: true },
      { name: "partie", type: "json", required: true, maxSize: 1000000 },
      { name: "jour", type: "number", onlyInt: true },
      { name: "marque", type: "text", required: true, min: 8, max: 40 },
      { name: "created", type: "autodate", onCreate: true, onUpdate: false },
      { name: "updated", type: "autodate", onCreate: true, onUpdate: true },
    ],
    indexes: ["CREATE UNIQUE INDEX idx_braise_parties_user ON braise_parties (user)"],
  }));
}, (app) => {
  app.delete(app.findCollectionByNameOrId("braise_parties"));
});
