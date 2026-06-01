import argparse
from pathlib import Path
import time

import gymnasium as gym
import torch

from dqn_lunarlander import DQNAgent


MODEL_PATH = Path("dqn_lunar.pth")


def countdown(seconds: int) -> None:
    if seconds <= 0:
        return

    print(f"Starting in {seconds} seconds...")
    for remaining in range(seconds, 0, -1):
        print(f"  {remaining}...")
        time.sleep(1)
    print("Demo running.\n")


def run_demo(episodes: int, model_path: Path, delay: int) -> None:
    if not model_path.exists():
        raise FileNotFoundError(
            f"Model checkpoint not found: {model_path}. "
            "Train the agent first to create dqn_lunar.pth."
        )

    env = gym.make("LunarLander-v3", render_mode="human")
    agent = DQNAgent()

    state_dict = torch.load(model_path, map_location=agent.device)
    agent.q_network.load_state_dict(state_dict)
    agent.target_network.load_state_dict(state_dict)
    agent.epsilon = 0.0

    print("Starting LunarLander demo...")
    print(f"Loaded model: {model_path}")
    print(f"Episodes: {episodes}")
    print("Close the render window or press Ctrl+C in Terminal to stop.\n")
    countdown(delay)

    try:
        for episode in range(1, episodes + 1):
            state, _ = env.reset()
            done = False
            total_reward = 0.0
            steps = 0

            while not done:
                action = agent.select_action(state)
                next_state, reward, terminated, truncated, _ = env.step(action)
                done = terminated or truncated
                state = next_state
                total_reward += reward
                steps += 1

            print(
                f"Demo Episode {episode}/{episodes} | "
                f"Reward: {total_reward:.2f} | Steps: {steps}"
            )
    finally:
        env.close()


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Render a trained DQN LunarLander agent for presentation/demo use."
    )
    parser.add_argument(
        "--episodes",
        type=int,
        default=3,
        help="Number of demo episodes to render.",
    )
    parser.add_argument(
        "--model",
        type=Path,
        default=MODEL_PATH,
        help="Path to the trained model checkpoint.",
    )
    parser.add_argument(
        "--delay",
        type=int,
        default=3,
        help="Countdown in seconds before the demo starts.",
    )
    return parser.parse_args()


if __name__ == "__main__":
    args = parse_args()
    run_demo(args.episodes, args.model, args.delay)
