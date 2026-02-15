export class EntityList{
    entities = [];


    add(EntityClass,time, ...args) {
        this.entities.push(new EntityClass(args,time, this));
    }

    draw(renderer) {
        for (const entity of this.entities) {
            entity.draw(renderer, this.camera);
        }
    }

    remove(entity) {
       const index = this.entities.indexOf(entity);

       if(index < 0 ) return;
       this.entities.splice(index,1);
    }

    update(time, renderer,camera) {
        for (const entity of this.entities) {
            entity.update(time, renderer, camera);
        }
    }

}
    



   