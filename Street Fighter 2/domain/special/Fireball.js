import { FighterAttackStrength, FighterAttackType, FighterDirection, FighterHurtBox, FighterState, HurtBox } from "../../application/constantsFighter.js";
import { FRAME_TIME } from "../../application/constantsGame.js";
import { Control } from "../../application/control.js";
import { FireballState, fireballVelocity } from "../../application/fireballConstants.js";
import { boxOverlap, getActualBoxDimensions, rectsOverlap } from "../../infrastructure/utils/collisions.js";

const frames = new Map([
    ['hadoken-fireball-1', [[422, 3699, 43, 32], [-15, -13, 30, 24], [-28, -20, 56, 38]]],
    ['hadoken-fireball-2', [[470, 3701, 56, 28], [-15, -13, 30, 24], [-28, -20, 56, 38]]],
    ['hadoken-fireball-3', [[0, 0, 0, 0], [-15, -13, 30, 24], [-28, -20, 56, 38]]],

    ['hadoken-fireball-collided-1', [[538, 3705, 26, 20], [0, 0, 0, 0]]],
    ['hadoken-fireball-collided-2', [[569, 3701, 15, 25], [0, 0, 0, 0]]],
    ['hadoken-fireball-collided-3', [[585, 3700, 29, 29], [0, 0, 0, 0]]],
    ['hadoken-fireball-collided-4', [[618, 3699, 32, 32], [0, 0, 0, 0]]],
]);

const animations = {
    [FireballState.ACTIVE]: [
        ['hadoken-fireball-1', 2], ['hadoken-fireball-3', 2],
        ['hadoken-fireball-2', 2], ['hadoken-fireball-3', 2],
    ],
    [FireballState.COLLIDED]: [
        ['hadoken-fireball-collided-1', 2], ['hadoken-fireball-collided-2', 2],
        ['hadoken-fireball-collided-2', 2], ['hadoken-fireball-collided-3', 2], ['hadoken-fireball-collided-4', 2],
    ]
};

export class Fireball {
    static activeFireballs = [];

    animationFrame = 0;
    state = FireballState.ACTIVE;

    constructor(time, fighter, strength, onEnd) {
        this.image = document.querySelector('img[alt="ken"]');
        this.fighter = fighter;
        this.velocity = fireballVelocity[strength];
        this.initialDirection = fighter.direction;
        Fireball.activeFireballs.push(this);

        const initialFrame = frames.get('hadoken-fireball-1');
        const [, hitbox] = initialFrame;

        const xOffset = hitbox[0] * this.initialDirection;
        const yOffset = hitbox[1];

        if (this.fighter.playerId === 0) {
            this.position = {
                x: this.fighter.position.x + (80 * this.initialDirection) - xOffset,
                y: this.fighter.position.y,
            };
        } else {
            this.position = {
                x: this.fighter.position.x + (20 * this.initialDirection) + xOffset,
                y: this.fighter.position.y,
            };
        }

        this.animationTimer = time.previous;
        this.onEnd = () => {
            Fireball.activeFireballs = Fireball.activeFireballs.filter(fb => fb !== this);
            onEnd(this);
        };
    }

    getCurrentHitbox() {
        const [x, y, width, height] = frames.get(animations[this.state][this.animationFrame][0])[1];
        let collisionPos = { ...this.position };
        if (this.fighter.playerId === 0) {
            collisionPos.x -= 60 * this.initialDirection;
        }
        return getActualBoxDimensions(
            collisionPos,
            this.initialDirection,
            { x, y, width, height }
        );
    }

    collidesWith(otherFireball) {
        const thisHitbox = this.getCurrentHitbox();
        const otherHitbox = otherFireball.getCurrentHitbox();
        return boxOverlap(thisHitbox, otherHitbox);
    }

    getCollidingFireballs() {
        if (this.state !== FireballState.ACTIVE) return [];
        const colliding = [];
        for (const otherFireball of Fireball.activeFireballs) {
            if (otherFireball === this || otherFireball.state !== FireballState.ACTIVE) continue;
            if (this.collidesWith(otherFireball)) colliding.push(otherFireball);
        }
        return colliding;
    }

    updateMovement(time, camera) {
        if (this.state !== FireballState.ACTIVE) return;

        if (this.fighter.playerId == 0) {
            this.position.x += (this.velocity * this.initialDirection) * time.secondsPassed;
        } else {
            this.position.x -= (this.velocity * this.initialDirection) * time.secondsPassed;
        }

        if (this.position.x - camera.position.x > 384 + 56 || this.position.x - camera.position.x < -56) {
            this.onEnd(this);
        }



        const hasCollidedWithOpponent = this.hasCollidedWithOpponent();
        if (this.fighter.opponent.currentState == FighterState.FALL) return;
        const collidedFireballs = this.getCollidingFireballs();

        if (hasCollidedWithOpponent || collidedFireballs.length > 0) {

            this.state = FireballState.COLLIDED;
            this.fighter.playAudio(this.fighter.hit);

            this.animationFrame = 0;
            this.animationTimer = time.previous + animations[this.state][this.animationFrame][1] * FRAME_TIME;

            if (hasCollidedWithOpponent) {
                this.fighter.onAttackHit(this.fighter.playerId, this.fighter.opponent.playerId, HurtBox.PUNCH, FighterAttackStrength.LIGHT);
                if (this.fighter.opponent.currentState !== FighterState.HURT_BODY_MEDIUM) {
                    this.fighter.opponent.currentState = FighterState.HURT_BODY_MEDIUM;
                }
                this.fighter.hit.play();
            }

            collidedFireballs.forEach(otherFireball => {
                if (otherFireball.state === FireballState.ACTIVE) {
                    otherFireball.state = FireballState.COLLIDED;
                    if (this.fighter.playerId == 0) {
                        otherFireball.position.x += 10;
                    }
                    else {
                        otherFireball.position.x -= 10;
                    }


                    otherFireball.animationFrame = 0;
                    otherFireball.animationTimer = time.previous + animations[FireballState.COLLIDED][0][1] * FRAME_TIME;

                }

            });
        }

    }

    updateAnimation(time) {
        if (time.previous < this.animationTimer) return;

        this.animationFrame += 1;
        if (this.animationFrame >= animations[this.state].length) {
            this.animationFrame = 0;
            if (this.state === FireballState.COLLIDED) this.onEnd(this);
        }

        this.animationTimer = time.previous + animations[this.state][this.animationFrame][1] * FRAME_TIME;
    }

    update(time, _, camera) {
        this.updateMovement(time, camera);
        this.updateAnimation(time);
    }

    hasCollidedWithOpponent() {
        const actualHitBox = this.getCurrentHitbox();

        for (const [, hurtBox] of Object.entries(this.fighter.opponent.boxes.hurt)) {
            const [ox, oy, oWidth, oHeight] = hurtBox;
            const actualOpponentHurtBox = getActualBoxDimensions(
                this.fighter.opponent.position,
                this.fighter.opponent.direction,
                { x: ox, y: oy, width: oWidth, height: oHeight }
            );

            if (boxOverlap(actualHitBox, actualOpponentHurtBox)) return true;
        }
        return false;
    }

    draw(renderer, camera) {
        const [frameKey] = animations[this.state][this.animationFrame];
        const [[x, y, width, height]] = frames.get(frameKey);

        let scaleX = (this.initialDirection === FighterDirection.RIGHT) ? 1 : -1;
        if (this.fighter.playerId == 0) {
            scaleX *= -1;
        }
        renderer.save();
        renderer.scale(scaleX, 1);
        renderer.drawImage(
            this.image,
            x, y, width, height,
            (this.position.x - camera.position.x) * scaleX,
            this.position.y - camera.position.y,
            width, height
        );
        renderer.restore();
    }
}