import argparse
from pathlib import Path
import time

import gymnasium as gym
import torch

from dqn_lunarlander import DQNAgent


MODEL_PATH = Path("dqn_lunar.pth")


def countdown(label: str, seconds: int) -> None:
    if seconds <= 0:
        return

    print(f"{label} starts in {seconds} seconds...")
    for remaining in range(seconds, 0, -1):
        print(f"  {remaining}...")
        time.sleep(1)
    print()


def run_random_episode(env) -> tuple[float, int]:
    state, _ = env.reset()
    done = False
    total_reward = 0.0
    steps = 0

    while not done:
        action = env.action_space.sample()
        state, reward, terminated, truncated, _ = env.step(action)
        done = terminated or truncated
        total_reward += reward
        steps += 1

    return total_reward, steps


def load_trained_agent(model_path: Path) -> DQNAgent:
    if not model_path.exists():
        raise FileNotFoundError(
            f"Model checkpoint not found: {model_path}. "
            "Train the agent first to create dqn_lunar.pth."
        )

    agent = DQNAgent()
    state_dict = torch.load(model_path, map_location=agent.device)
    agent.q_network.load_state_dict(state_dict)
    agent.target_network.load_state_dict(state_dict)
    agent.epsilon = 0.0
    return agent


def run_trained_episode(env, agent: DQNAgent) -> tuple[float, int]:
    state, _ = env.reset()
    done = False
    total_reward = 0.0
    steps = 0

    while not done:
        action = agent.select_action(state)
        state, reward, terminated, truncated, _ = env.step(action)
        done = terminated or truncated
        total_reward += reward
        steps += 1

    return total_reward, steps


def run_comparison(model_path: Path, delay: int) -> None:
    env = gym.make("LunarLander-v3", render_mode="human")
    agent = load_trained_agent(model_path)

    print("LunarLander comparison demo")
    print(f"Loaded model: {model_path}")
    print("Sequence: random agent first, trained agent second.")
    print("Close the render window or press Ctrl+C in Terminal to stop.\n")

    try:
        countdown("Random policy", delay)
        random_reward, random_steps = run_random_episode(env)
        print(f"Random Policy | Reward: {random_reward:.2f} | Steps: {random_steps}\n")

        time.sleep(2)

        countdown("Trained policy", delay)
        trained_reward, trained_steps = run_trained_episode(env, agent)
        print(f"Trained Policy | Reward: {trained_reward:.2f} | Steps: {trained_steps}\n")

        print("Summary")
        print(f"Random Reward : {random_reward:.2f}")
        print(f"Trained Reward: {trained_reward:.2f}")
    finally:
        env.close()


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Show a random LunarLander run followed by the trained DQN policy."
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
        help="Countdown in seconds before each run.",
    )
    return parser.parse_args()


if __name__ == "__main__":
    args = parse_args()
    run_comparison(args.model, args.delay)
