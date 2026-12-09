namespace SpriteKind {
    export const Asteroid = SpriteKind.create()
    export const QRCode = SpriteKind.create()
    export const Supplies = SpriteKind.create()
}
let numCols = 0
function InitPlayer () {
    playerSquare = sprites.create(assets.image`player`, SpriteKind.Player)
    info.setScore(0)
    info.changeLifeBy(-2)
    playerSquare.setPosition(75, 116)
    playerSquare.setStayInScreen(true)
    controller.moveSprite(playerSquare, 100, 100)
}
function InitVariables () {
    hasPlayer = false
    FPS = 1000
    AlienGenCount = 1
    Level = 0
    AlienCount = 0
    EnemyVel = 35
    maxShots = 3
}
function spawnAsteriod (numToGen: number) {
    for (let index = 0; index < numToGen; index++) {
        if (Math.percentChance(15)) {
            BogeySquare = sprites.create(assets.image`Asteroid0`, SpriteKind.Asteroid)
        } else {
            BogeySquare = sprites.create(assets.image`Asteroid`, SpriteKind.Asteroid)
        }
        BogeySquare.setPosition(randint(16, 155), 0)
        BogeySquare.setVelocity(0, EnemyVel)
        BogeySquare.setFlag(SpriteFlag.AutoDestroy, true)
    }
}
controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    if (info.life() != 0 && hasPlayer != false && sprites.allOfKind(SpriteKind.Projectile).length < maxShots) {
        music.play(music.melodyPlayable(music.pewPew), music.PlaybackMode.InBackground)
        dart = sprites.createProjectileFromSprite(assets.image`player-laser`, playerSquare, 0, -100)
    }
})
function startGame () {
    sprites.destroy(textSprite)
    sprites.destroy(QR)
    sprites.destroy(textSprite2)
    sprites.destroy(textSprite3)
    sprites.destroy(textSprite4)
    music.play(music.melodyPlayable(music.beamUp), music.PlaybackMode.InBackground)
    scene.setBackgroundImage(assets.image`GameBG`)
    hasPlayer = true
    info.changeLifeBy(2)
    InitPlayer()
}
sprites.onOverlap(SpriteKind.Player, SpriteKind.Supplies, function (sprite, otherSprite) {
    sprites.destroy(otherSprite)
    if (Math.percentChance(50)) {
        info.changeLifeBy(randint(1, 3))
    } else {
        spawnAsteriod(1)
    }
    if (Math.percentChance(50)) {
        info.changeScoreBy(randint(25, 250))
    } else {
        spawnAsteriod(1)
    }
})
sprites.onOverlap(SpriteKind.Projectile, SpriteKind.Asteroid, function (sprite, otherSprite) {
    sprites.destroy(sprite)
    otherSprite.startEffect(effects.disintegrate)
    music.play(music.melodyPlayable(music.bigCrash), music.PlaybackMode.InBackground)
    sprites.destroy(otherSprite)
    if (Math.percentChance(10)) {
        SpawnMysterySupplyDrop(otherSprite)
    }
    info.changeScoreBy(25)
})
function moveAsteriod () {
    for (let value of sprites.allOfKind(SpriteKind.Asteroid)) {
        value.y += 4
        if (value.y > scene.screenHeight() - value.height / 2) {
            game.gameOver(false)
        }
    }
}
function SpawnGreenAlien () {
    AsteroidShiftAmt = -4
    aliensMoveLeft = 1
    AlienSquare = sprites.create(assets.image`Alien`, SpriteKind.Enemy)
    AlienSquare.setPosition(16, randint(0, 50))
    AlienCount += 1
    moveAliens()
    calcNextAlienMove()
}
info.onScore(10000, function () {
    music.play(music.melodyPlayable(music.baDing), music.PlaybackMode.UntilDone)
    music.play(music.melodyPlayable(music.baDing), music.PlaybackMode.UntilDone)
    music.play(music.melodyPlayable(music.baDing), music.PlaybackMode.UntilDone)
    info.changeLifeBy(1)
})
function moveAliens () {
    sprite_list = sprites.allOfKind(SpriteKind.Enemy)
    aliensMoveDown = 0
    for (let index2 = 0; index2 <= numCols; index2++) {
        if (index2 < sprite_list.length) {
            if (aliensMoveLeft == 1 && sprite_list[index2].x <= AsteroidShiftAmt) {
                aliensMoveDown = 1
            } else if (aliensMoveLeft == 0 && sprite_list[index2].x >= scene.screenWidth() - AsteroidShiftAmt) {
                aliensMoveDown = 1
            }
        }
    }
    if (aliensMoveDown == 1) {
        aliensMoveLeft = 1 - aliensMoveLeft
        moveAlienDown()
    } else {
        if (aliensMoveLeft == 1) {
            alienDelta = 0 - AsteroidShiftAmt
        } else {
            alienDelta = AsteroidShiftAmt
        }
        moveAlienHoriz()
    }
}
sprites.onOverlap(SpriteKind.Player, SpriteKind.Asteroid, function (sprite, otherSprite) {
    sprites.destroy(otherSprite)
    music.play(music.melodyPlayable(music.bigCrash), music.PlaybackMode.InBackground)
    scene.cameraShake(4, 500)
    sprite.startEffect(effects.fire, 200)
    info.changeLifeBy(-1)
})
function moveAlienHoriz () {
    for (let value2 of sprites.allOfKind(SpriteKind.Enemy)) {
        value2.x += alienDelta
    }
}
function moveAlienDown () {
    for (let value3 of sprites.allOfKind(SpriteKind.Enemy)) {
        value3.y += 4
        if (value3.y > scene.screenHeight() - value3.height / 2) {
            game.gameOver(false)
        }
    }
}
function calcNextAlienMove () {
    let currAlienPause = 0
    nextAlienMove = game.runtime() + currAlienPause
}
function SpawnMysterySupplyDrop (otherSprite: Sprite) {
    MysteryBoxSprite = sprites.create(assets.image`MysteryBox`, SpriteKind.Supplies)
    MysteryBoxSprite.x = otherSprite.x
    MysteryBoxSprite.y = otherSprite.y
    MysteryBoxSprite.setVelocity(0, 25)
    MysteryBoxSprite.setFlag(SpriteFlag.AutoDestroy, true)
}
function FireAlienLasers (amount: number) {
    for (let index = 0; index < amount; index++) {
        if (Math.percentChance(50)) {
            alienLaser = sprites.create(assets.image`alien-laser`, SpriteKind.Player)
            alienLaser.setPosition(AlienSquare.x, AlienSquare.y)
            alienLaser.setVelocity(0, 100)
            alienLaser.setFlag(SpriteFlag.AutoDestroy, true)
        }
    }
}
function InitCreditScreen () {
    effects.starField.startScreenEffect()
    textSprite = textsprite.create("Infinite Space Shooter", 0, 5)
    textSprite.setPosition(scene.screenWidth() / 2, 16)
    QR = sprites.create(assets.image`DonationQR`, SpriteKind.QRCode)
    QR.setPosition(scene.screenWidth() / 2, 50)
    textSprite2 = textsprite.create("Scan to Donate", 0, 5)
    textSprite2.setPosition(scene.screenWidth() / 2, scene.screenHeight() / 2 + 16)
    textSprite3 = textsprite.create("Press any button to start", 0, 5)
    textSprite3.setPosition(scene.screenWidth() / 2, scene.screenHeight() / 2 + 32)
    textSprite4 = textsprite.create("the game.", 0, 5)
    textSprite4.setPosition(scene.screenWidth() / 2, scene.screenHeight() / 2 + 40)
}
function nuke () {
    sprites.destroyAllSpritesOfKind(SpriteKind.Player)
    sprites.destroyAllSpritesOfKind(SpriteKind.Enemy)
    sprites.destroyAllSpritesOfKind(SpriteKind.Player)
    Level += 1
}
sprites.onOverlap(SpriteKind.Projectile, SpriteKind.Enemy, function (sprite, otherSprite) {
    sprites.destroy(sprite)
    otherSprite.startEffect(effects.disintegrate)
    music.play(music.melodyPlayable(music.bigCrash), music.PlaybackMode.InBackground)
    sprites.destroy(otherSprite)
    AlienCount += -1
    info.changeScoreBy(randint(0, 100))
})
function checklevel () {
    if (AlienCount == 0) {
        Level += 1
        if (Level == 1) {
            SpawnGreenAlien()
            FireAlienLasers(1)
        } else if (Level == 2) {
            SpawnGreenAlien()
            FireAlienLasers(1)
        } else if (Level == 3) {
            SpawnGreenAlien()
            FireAlienLasers(1)
        } else if (Level == 4) {
            SpawnGreenAlien()
            FireAlienLasers(1)
        } else if (Level == 5) {
            EnemyVel += 10
            SpawnGreenAlien()
            FireAlienLasers(1)
        } else {
            game.gameOver(true)
        }
    }
}
sprites.onOverlap(SpriteKind.Player, SpriteKind.Enemy, function (sprite, otherSprite) {
    sprites.destroy(otherSprite)
    music.play(music.melodyPlayable(music.bigCrash), music.PlaybackMode.UntilDone)
    scene.cameraShake(4, 500)
    sprite.startEffect(effects.fire, 200)
    info.changeLifeBy(-1)
})
let alienLaser: Sprite = null
let MysteryBoxSprite: Sprite = null
let nextAlienMove = 0
let alienDelta = 0
let aliensMoveDown = 0
let sprite_list: Sprite[] = []
let AlienSquare: Sprite = null
let aliensMoveLeft = 0
let AsteroidShiftAmt = 0
let textSprite4: TextSprite = null
let textSprite3: TextSprite = null
let textSprite2: TextSprite = null
let QR: Sprite = null
let textSprite: TextSprite = null
let dart: Sprite = null
let BogeySquare: Sprite = null
let maxShots = 0
let EnemyVel = 0
let AlienCount = 0
let Level = 0
let AlienGenCount = 0
let FPS = 0
let hasPlayer = false
let playerSquare: Sprite = null
InitCreditScreen()
InitVariables()
pauseUntil(() => controller.anyButton.isPressed())
startGame()
game.onUpdateInterval(FPS, function () {
    spawnAsteriod(1)
})
