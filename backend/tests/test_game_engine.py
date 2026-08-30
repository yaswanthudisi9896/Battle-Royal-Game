import pytest
import asyncio
from app.game.engine import GameEngine
from app.game.player import Player
from app.game.collision import check_circle_circle_collision, check_circle_aabb_collision
from app.game.powerups import PowerUp

def test_collision_math():
    # Circle-Circle collision
    assert check_circle_circle_collision(0, 0, 10, 15, 0, 10) is True  # Distance 15 <= radius sum 20
    assert check_circle_circle_collision(0, 0, 10, 30, 0, 10) is False # Distance 30 > radius sum 20

    # Circle-AABB collision
    rect = {"x": 100, "y": 100, "width": 100, "height": 100}
    assert check_circle_aabb_collision(90, 150, 15, rect) is True
    assert check_circle_aabb_collision(50, 50, 10, rect) is False

def test_player_mechanics():
    p = Player("p1", "PlayerOne", "avatar1", 500, 500)
    assert p.health == 100
    assert p.can_attack() is True
    
    # Trigger attack
    p.trigger_attack()
    assert p.can_attack() is False  # On cooldown

    # Take damage
    dmg, eliminated = p.take_damage(30, "p2")
    assert dmg == 30
    assert p.health == 70
    assert eliminated is False

    # Apply SHIELD buff & damage reduction
    p.apply_buff("SHIELD", {"duration": 6.0})
    dmg, eliminated = p.take_damage(40, "p2")
    assert dmg == 20  # 50% of 40
    assert p.health == 50

    # Dash trigger
    p.set_move_direction(1, 0)
    dashed = p.trigger_dash()
    assert dashed is True
    assert p.is_dashing is True

@pytest.mark.asyncio
async def test_game_engine_lifecycle():
    engine = GameEngine("TEST-ROOM")
    p1 = engine.add_player("p1", "PlayerOne", "avatar1")
    p2 = engine.add_player("p2", "PlayerTwo", "avatar2")
    
    assert len(engine.players) == 2
    assert engine.status == "WAITING"

    # Handle input attack
    engine.status = "ACTIVE"
    engine.handle_input("p1", "player_attack", {"target_x": 600, "target_y": 500})
    assert len(engine.projectiles) == 1
    assert engine.projectiles[0].owner_id == "p1"
