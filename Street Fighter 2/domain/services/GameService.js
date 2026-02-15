import { STAGE_FLOOR } from "../../application/constantsStage.js";
import { FighterDirection, FighterState } from "../../application/constantsFighter.js";

class GameService {
    constructor(){

    }

    collisionHandlerBoundaries(xPos,yPos,width,height,velocity){
       
        //HANDLER FOR BOUNDARIES
        if(xPos > width ||  xPos < 0){
            velocity = -velocity;
            console.log("collision");
        }

        return velocity;
    }

   handleFlipping(current) {
    // Only process for player 0 if there is an opponent.
    if (!current.opponent || current.playerId !== 0) return;
    
    const distanceBetween = current.position.x - current.opponent.position.x;
    if (Math.abs(distanceBetween) > 8) return; // Only flip if close enough.

    // Check if both fighters are on the stage floor.
    const bothOnFloor = (current.position.y === STAGE_FLOOR && current.opponent.position.y === STAGE_FLOOR);

    if (bothOnFloor) {
        if (current.position.x <= current.opponent.position.x) {
            // Current is to the left: both face left.
            current.direction = FighterDirection.LEFT;
            current.opponent.direction = FighterDirection.LEFT;
            // Reposition: opponent is 60 to the right of current, then current is 15 to the right of opponent.
            current.opponent.position.x = current.position.x + 60;
            current.position.x = current.opponent.position.x + 15;
        } else {
            // Current is to the right: both face right.
            current.direction = FighterDirection.RIGHT;
            current.opponent.direction = FighterDirection.RIGHT;
            current.opponent.position.x = current.position.x - 60;
            current.position.x = current.opponent.position.x - 15;
        }
    } else {
        // If not both on floor, adjust based on relative x positions.
        if (current.position.x <= current.opponent.position.x) {
            current.direction = FighterDirection.LEFT;
            current.opponent.direction = FighterDirection.LEFT;
            current.position.x += 60;
            current.opponent.position.x += 45;
            current.velocity.x *= current.direction;
            current.opponent.velocity.x *= current.direction;
        } else {
            current.direction = FighterDirection.RIGHT;
            current.opponent.direction = FighterDirection.RIGHT;
            current.position.x -= 60;
            current.opponent.position.x -= 45;
            current.velocity.x *= -current.direction;
            current.opponent.velocity.x *= -current.direction;
        }
    }
}

}

export {GameService};