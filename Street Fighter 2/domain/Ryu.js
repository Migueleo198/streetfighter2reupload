import { Sprite } from "./sprite.js";
import { FighterState, PushBox, FighterDirection, HurtBox, FIGHTER_HURT_DELAY, FighterAttackType } from "../application/constantsFighter.js";
import * as control from '../application/inputHandler.js';
import { STAGE_FLOOR } from "../application/constantsStage.js";
import { Fireball } from "./special/Fireball.js";
import { Control } from "../application/control.js";
import { FireballState } from "../application/fireballConstants.js";

export class Ryu extends Sprite {
    constructor(x, y, imageSrc, velocity, playerId, onAttackHit,addEntity) {
        super(480, STAGE_FLOOR, "./assets/spriteSheets/Arcade - Street Fighter 2 Super Street Fighter 2 - Ryu.png", FighterDirection.RIGHT, 0, onAttackHit);

        this.opponent;
        this.addEntity=addEntity;
        this.states[FighterState.SPECIAL_1] = {
              attackType: FighterAttackType.PUNCH,
            init: this.handleHadoukenInit.bind(this),
            update: this.handleHadoukenState.bind(this),
        }

        this.position;
        
        this.hadoukenSound = document.body.querySelector('.hadouken');

        this.fireball = {fired: false,strength:undefined};

        this.frames = new Map([
            // IDLE
            ['idle-1', [[75, 14, 60, 89], PushBox.IDLE, [[-18, -87, 24, 16], [-22, -73, 40, 42], [-22, -32, 40, 32]]]],
            ['idle-2', [[7, 14, 59, 90], PushBox.IDLE, [[-17, -88, 23, 16], [-21, -74, 39, 42], [-21, -33, 39, 32]]]],
            ['idle-3', [[277, 11, 58, 92], PushBox.IDLE, [[-16, -90, 22, 16], [-20, -76, 38, 42], [-20, -35, 38, 32]]]],
            ['idle-4', [[211, 10, 55, 93], PushBox.IDLE, [[-15, -91, 21, 16], [-19, -77, 37, 42], [-19, -36, 37, 32]]]],

            // MOVE FORWARD
            ['forwards-1', [[9, 136, 53, 83], PushBox.IDLE, [[-14, -81, 20, 14], [-18, -67, 36, 40], [-18, -27, 36, 30]]]],
            ['forwards-2', [[78, 131, 60, 89], PushBox.IDLE, [[-17, -87, 23, 15], [-21, -73, 39, 41], [-21, -33, 39, 31]]]],
            ['forwards-3', [[152, 128, 64, 92], PushBox.IDLE, [[-19, -90, 25, 16], [-23, -76, 45, 42], [-23, -35, 45, 32]]]],
            ['forwards-4', [[229, 130, 63, 90], PushBox.IDLE, [[-18, -88, 24, 15], [-22, -74, 40, 41], [-22, -34, 40, 31]]]],
            ['forwards-5', [[307, 128, 54, 91], PushBox.IDLE, [[-15, -89, 21, 15], [-19, -75, 37, 41], [-19, -35, 37, 31]]]],
            ['forwards-6', [[371, 128, 50, 89], PushBox.IDLE, [[-13, -87, 19, 14], [-17, -73, 35, 40], [-17, -33, 35, 30]]]],

            // MOVE BACKWARD
            ['backwards-1', [[777, 128, 61, 87], PushBox.IDLE, [[-17, -85, 23, 14], [-21, -71, 39, 40], [-21, -31, 39, 30]]]],
            ['backwards-2', [[430, 124, 59, 90], PushBox.IDLE, [[-16, -88, 22, 15], [-20, -74, 38, 41], [-20, -34, 38, 31]]]],
            ['backwards-3', [[559, 124, 57, 90], PushBox.IDLE, [[-15, -88, 21, 15], [-19, -74, 37, 41], [-19, -34, 37, 31]]]],
            ['backwards-4', [[495, 124, 58, 90], PushBox.IDLE, [[-16, -88, 22, 15], [-20, -74, 38, 41], [-20, -34, 38, 31]]]],
            ['backwards-5', [[631, 125, 58, 91], PushBox.IDLE, [[-16, -89, 22, 15], [-20, -75, 38, 41], [-20, -35, 38, 31]]]],
            ['backwards-6', [[707, 126, 67, 89], PushBox.IDLE, [[-19, -87, 25, 14], [-23, -73, 43, 40], [-23, -33, 43, 30]]]],

            // JUMP UP
            ['jump-up-1', [[67, 244, 56, 104], PushBox.JUMP, [[-16, -102, 22, 16], [-20, -88, 38, 42], [-20, -47, 38, 32]]]],
            ['jump-up-2', [[138, 233, 50, 89], PushBox.JUMP, [[-14, -87, 20, 15], [-18, -73, 36, 41], [-18, -33, 36, 31]]]],
            ['jump-up-3', [[197, 233, 54, 77], PushBox.JUMP, [[-15, -75, 21, 13], [-19, -61, 37, 39], [-19, -21, 37, 29]]]],
            ['jump-up-4', [[259, 240, 48, 70], PushBox.JUMP, [[-13, -68, 19, 12], [-17, -54, 35, 38], [-17, -14, 35, 28]]]],
            ['jump-up-5', [[319, 234, 48, 89], PushBox.JUMP, [[-13, -87, 19, 14], [-17, -73, 35, 40], [-17, -33, 35, 30]]]],
            ['jump-up-6', [[375, 244, 55, 109], PushBox.JUMP, [[-16, -107, 22, 15], [-20, -93, 38, 41], [-20, -53, 38, 31]]]],

            // LAND THE JUMP
            ['jump-land', [[7, 268, 55, 85], PushBox.IDLE, [[-16, -83, 22, 15], [-20, -69, 38, 41], [-20, -29, 38, 31]]]],

            // JUMP ROLL
            ['jump-roll-1', [[878, 121, 55, 103], PushBox.JUMP, [[-16, -101, 22, 15], [-20, -87, 38, 41], [-20, -47, 38, 31]]]],
            ['jump-roll-2', [[442, 261, 61, 78], PushBox.JUMP, [[-18, -76, 24, 14], [-22, -62, 42, 40], [-22, -22, 42, 30]]]],
            ['jump-roll-3', [[507, 259, 104, 42], PushBox.JUMP, [[-32, -40, 48, 12], [-36, -26, 64, 38], [-36, 14, 64, 28]]]],
            ['jump-roll-4', [[617, 240, 53, 82], PushBox.JUMP, [[-15, -80, 21, 14], [-19, -66, 37, 40], [-19, -26, 37, 30]]]],
            ['jump-roll-5', [[676, 257, 122, 44], PushBox.JUMP, [[-38, -42, 42, 12], [-42, -28, 58, 38], [-42, 12, 58, 28]]]],
            ['jump-roll-6', [[804, 258, 71, 87], PushBox.JUMP, [[-21, -85, 29, 15], [-25, -71, 45, 41], [-25, -31, 45, 31]]]],
            ['jump-roll-7', [[883, 261, 54, 109], PushBox.JUMP, [[-16, -107, 22, 15], [-20, -93, 38, 41], [-20, -53, 38, 31]]]],

            // CROUCH
            ['crouch-1', [[551, 21, 53, 83], PushBox.IDLE, [[-16, -81, 22, 15], [-20, -67, 38, 41], [-20, -27, 38, 31]]]],
            ['crouch-2', [[611, 36, 57, 69], PushBox.BEND, [[-17, -66, 23, 14], [-21, -52, 39, 40], [-21, -12, 39, 30]]]],
            ['crouch-3', [[679, 44, 61, 61], PushBox.CROUCH, [[-18, -59, 24, 13], [-22, -45, 40, 39], [-22, -5, 40, 29]]]],

            // LIGHT PUNCH
            ['light-punch-1', [[9, 365, 64, 91], PushBox.IDLE, HurtBox.IDLE]],
            ['light-punch-2', [[98, 365, 92, 91], PushBox.IDLE, HurtBox.IDLE, [11, -85, 35, 18]]],

            // MEDIUM PUNCH
            ['medium-punch-1', [[6, 466, 60, 94], PushBox.IDLE, HurtBox.IDLE]],
            ['medium-punch-2', [[86, 465, 74, 95], PushBox.IDLE, HurtBox.PUNCH]],
            ['medium-punch-3', [[175, 465, 108, 94], PushBox.IDLE, HurtBox.PUNCH, [20, -85, 55, 18]]],

            // HEAVY PUNCH
            ['heavy-punch-1', [[175, 465, 108, 94], PushBox.IDLE, HurtBox.PUNCH]],

            // LIGHT KICK
            ['light-kick-1', [[87, 923, 66, 92], PushBox.IDLE, [[-19, -90, 25, 16], [-23, -76, 45, 42], [-23, -36, 45, 32]]]],
            ['light-kick-2', [[162, 922, 114, 94], PushBox.IDLE, [
                [-36, -92, 30, 16],  // Extended leg
                [-23, -78, 30, 42],  // Body
                [-23, -38, 30, 32]   // Supporting leg
            ], [20, -85, 60, 18]]],

            // HEAVY KICK
            ['heavy-kick-1', [[5, 1196, 61, 90], PushBox.IDLE, [[-18, -88, 24, 16], [-22, -74, 40, 42], [-22, -34, 40, 32]]]],
            ['heavy-kick-2', [[72, 1192, 94, 94], PushBox.IDLE, [
                [-30, -92, 44, 16],  // Wind-up leg
                [-22, -78, 40, 42],  // Body
                [-22, -38, 40, 32]   // Base leg
            ]]],
            ['heavy-kick-3', [[176, 1191, 120, 94], PushBox.IDLE, [
                [-40, -92, 56, 16],  // Extended leg
                [-28, -78, 48, 42],  // Body
                [-28, -38, 48, 32]   // Base leg
            ]]],
            ['heavy-kick-4', [[306, 1208, 101, 77], PushBox.IDLE, [
                [-32, -75, 48, 14],  // Follow-through leg
                [-24, -61, 40, 40],  // Body
                [-24, -21, 40, 30]   // Base leg
            ]]],
            ['heavy-kick-5', [[418, 1204, 64, 81], PushBox.IDLE, [
                [-20, -79, 28, 14],  // Recoiling leg
                [-22, -65, 40, 40],  // Body
                [-22, -25, 40, 30]   // Base leg
            ]]],

            // Hit Face
            ['hit-face-1', [[169, 2024, 62, 90], [41, 87], PushBox.IDLE, [[-25, -89, 20, 20], [-33, -74, 48, 46], [-30, -37, 40, 38]]]],
            ['hit-face-2', [[238, 2025, 68, 89], [47, 86], PushBox.IDLE, [[-42, -88, 20, 20], [-46, -74, 48, 46], [-33, -37, 40, 38]]]],
            ['hit-face-3', [[314, 2025, 72, 88], [53, 85], PushBox.IDLE, [[-52, -87, 20, 20], [-53, -71, 40, 46], [-33, -37, 40, 38]]]],
            ['hit-face-4', [[1031, 2257, 81, 93], [56, 98], PushBox.IDLE, [[-57, -88, 20, 20], [-53, -71, 40, 46], [-33, -37, 40, 38]]]],

            // Hit Stomach
            ['hit-stomach-1', [[7, 2047, 77, 87], PushBox.IDLE, HurtBox.IDLE,]],
            ['hit-stomach-2', [[93, 2045, 66, 88], PushBox.IDLE, HurtBox.IDLE]],


            // Stunned
            ['stun-1', [[947, 1926, 77, 87], [28, 85], PushBox.IDLE, [[8, -87, 28, 18], [-16, -75, 48, 46], [-26, -31, 40, 32]]]],
            ['stun-2', [[1034, 1924, 65, 89], [28, 87], PushBox.IDLE, [[-9, -89, 28, 18], [-23, -75, 48, 46], [-26, -31, 40, 32]]]],
            ['stun-3', [[1108, 1923, 67, 90], [35, 88], PushBox.IDLE, [[-22, -91, 28, 18], [-30, -72, 42, 40], [-26, -31, 48, 32]]]],

            //FALL
            ['fall-1', [[470, 2160, 66, 82], PushBox.IDLE]],
            ['fall-2', [[544, 2167, 68, 79], PushBox.IDLE]],
            ['fall-3', [[726, 2197, 102, 45], PushBox.IDLE]],
            ['fall-4', [[911, 2193, 120, 53], PushBox.IDLE]],
            ['fall-5', [[1040, 2217, 128, 31], PushBox.IDLE]],
            ['fall-6', [[1174, 2220, 93, 34], PushBox.IDLE]],
            ['fall-7', [[1280, 2184, 57, 70], PushBox.IDLE]],
            ['fall-8', [[1348, 2143, 47, 115], PushBox.IDLE]],
            ['fall-9', [[1422, 2184, 80, 69], PushBox.IDLE]],
            ['fall-10', [[1535, 2181, 54, 77], PushBox.IDLE]],

            //HADOUKEN
            ['special-1',[[16,1790,74,90],PushBox.IDLE,HurtBox.IDLE]],
            ['special-2',[[111,1796,85,84],PushBox.IDLE,HurtBox.IDLE]],
            ['special-3',[[209,1798,90,83],PushBox.IDLE,HurtBox.IDLE]],
            ['special-4',[[314,1804,106,77],PushBox.IDLE,HurtBox.IDLE]],


        ]);




        this.animations = {
            [FighterState.IDLE]: [
                ['idle-1', 68], ['idle-2', 68], ['idle-3', 68], ['idle-4', 68]
            ],
            [FighterState.WALK_FORWARD]: [
                ['forwards-1', 65], ['forwards-2', 65], ['forwards-3', 65],
                ['forwards-4', 65], ['forwards-5', 65], ['forwards-6', 65]
            ],
            [FighterState.WALK_BACKWARD]: [
                ['backwards-1', 65], ['backwards-2', 65], ['backwards-3', 65],
                ['backwards-4', 65], ['backwards-5', 65], ['backwards-6', 65]
            ],
            [FighterState.JUMP_UP]: [
                ['jump-up-1', 180], ['jump-up-2', 100], ['jump-up-3', 100],
                ['jump-up-4', 100], ['jump-up-5', 100], ['jump-up-6', -1]
            ],
            [FighterState.JUMP_FORWARD]: [
                ['jump-roll-1', 20], ['jump-roll-2', 50], ['jump-roll-3', 50],
                ['jump-roll-4', 50], ['jump-roll-5', 50], ['jump-roll-6', 50],
                ['jump-roll-7', 0]
            ],
            [FighterState.JUMP_BACKWARD]: [
                ['jump-roll-7', 260], ['jump-roll-6', 60], ['jump-roll-5', 60],
                ['jump-roll-4', 60], ['jump-roll-3', 60], ['jump-roll-2', 60],
                ['jump-roll-1', 0.1]
            ],
            [FighterState.JUMP_LAND]: [
                ['jump-land', 50], ['jump-land', -2]
            ],
            [FighterState.CROUCH]: [
                ['crouch-1', 30], ['crouch-2', 30],
                ['crouch-3', 30], ['crouch-3', -2]
            ],
            [FighterState.LIGHT_PUNCH]: [
                ['light-punch-1', 33], ['light-punch-2', 66],
                ['light-punch-1', 66], ['light-punch-1', 66]
            ],
            [FighterState.MEDIUM_PUNCH]: [
                ['medium-punch-1', 16], ['medium-punch-2', 33],
                ['medium-punch-3', 66], ['heavy-punch-1', 50],
                ['heavy-punch-1', 50]
            ],
            [FighterState.HEAVY_PUNCH]: [
                ['heavy-punch-1', 50], ['heavy-punch-1', 33],
                ['heavy-punch-1', 100], ['heavy-punch-1', 166],
                ['heavy-punch-1', 199], ['heavy-punch-1', 33],
                ['heavy-punch-1', 33], ['heavy-punch-1', 33]
            ],
            [FighterState.LIGHT_KICK]: [
                ['light-kick-1', 50], ['light-kick-2', 133],
                ['light-kick-1', 50], ['light-kick-1', -1]
            ],

            [FighterState.HURT_BODY_MEDIUM]: [
                ['hit-stomach-1', FIGHTER_HURT_DELAY], ['hit-stomach-1', 140],
                ['hit-stomach-2', 130], ['hit-stomach-2', 130], ['hit-stomach-2', 140]
            ],
            [FighterState.FALL]: [
                ['fall-1', 200], ['fall-1', 200],
                ['fall-1', 200], ['fall-1', 200],
                ['fall-2', 100],
                ['fall-3', 100], ['fall-4', 100], ['fall-5', 100],
                ['fall-5', 100],  ['fall-5', 100],
                ['fall-5', 100],  ['fall-5', 100],
                ['fall-5', 100],  ['fall-5', 100],
                ['fall-5', 100], ['fall-6', 100],
                ['fall-7', 100],
                ['fall-8', 100],

               
                
                ['fall-9', 50],['fall-9', 50],
                ['fall-10', 50], ['fall-10', 50],
            ],
            [FighterState.SPECIAL_1]: [
                ['special-1', 2],['special-2', 8],['special-3', 2],
                ['special-4', 300],['special-4', 300],
            ]

        };

        this.initialVelocity = {
            x: {
                [FighterState.WALK_FORWARD]: 200,
                [FighterState.WALK_BACKWARD]: -150,
                [FighterState.JUMP_FORWARD]: 170,
                [FighterState.JUMP_BACKWARD]: -200
            },
            jump: {
                y: -420
            }
        };

        this.gravity = 1000;

        // Initialize punch charge time (unused in this approach)
        this.punchChargeTime = 0;
    }

    // Override update method to hold the last frame of MEDIUM_PUNCH while the punch button remains held.
    update(time, renderer, camera) {
        // Call the base update (which updates animation, physics, etc.)
        super.update(time, renderer, camera);

        // For MEDIUM_PUNCH, if we're at the last frame, freeze the animation if the punch key is still held.
        if (this.currentState === FighterState.MEDIUM_PUNCH) {
            const anim = this.animations[FighterState.MEDIUM_PUNCH];
            if (this.animationFrame === anim.length - 1) {
                if (control.isKeyDown(this.playerId, 'KeyJ')) {
                    // Freeze the animation by not advancing the frame
                    return;
                } else {
                    // Once the key is released, transition to idle or another appropriate state.
                    this.changeState(FighterState.IDLE);
                }
            }
        }
    }

    // Override draw method to adjust punch frame positioning
    draw(renderer, camera) {
        const [frameKey] = this.animations[this.currentState][this.animationFrame];
        const frameData = this.frames.get(frameKey);
        if (!frameData) return;

        const [srcParams, pushBox] = frameData;
        const [srcX, srcY, frameWidth, frameHeight] = srcParams;

        // Calculate drawing position relative to the camera
        let drawX = this.position.x - camera.position.x;
        let drawY = this.position.y - camera.position.y;

        // For LIGHT_PUNCH, adjust drawX if needed (example logic)
        if (this.currentState === FighterState.LIGHT_PUNCH) {
            const normalPunchWidth = 64;
            if (frameWidth !== normalPunchWidth) {
                drawX -= ((frameWidth - normalPunchWidth) / 2) * this.direction;
            }
        }


        // Similar logic can be applied for medium/heavy punch if needed

        renderer.save();
        renderer.scale(this.direction, 1);
        renderer.drawImage(
            this.image,
            srcX, srcY, frameWidth, frameHeight,
            drawX * this.direction, drawY,
            frameWidth, frameHeight
        );
        renderer.restore();
    }

    handleHadoukenInit(){
        this.velocity.x=0;
        this.velocity.y=0;
        this.position.y+=10;
        this.playAudio(this.hadoukenSound);
        this.fireball = {fired: false,strength:Control.MEDIUM_PUNCH};
    }

    handleHadoukenState(time){
        
        if(!this.fireball.fired && this.animationFrame === 3){
            this.fireball.fired = true;
            
            this.addEntity(Fireball, time , this, this.fireball.strength);
            
        }
        if (this.animationFrame >= this.animations[FighterState.SPECIAL_1].length -1) {
           
        
            this.changeState(FighterState.IDLE);
    
            } 
        
    }
    

}