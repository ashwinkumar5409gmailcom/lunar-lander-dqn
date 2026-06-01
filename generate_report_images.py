from pathlib import Path
import random

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import torch
from PIL import Image
import gymnasium as gym

from dqn_lunarlander import DQNAgent


ROOT = Path(__file__).resolve().parent
DELIVERABLES = ROOT / "deliverables"
DELIVERABLES.mkdir(exist_ok=True)

MODEL_PATH = ROOT / "dqn_lunar.pth"
TRAINED_FRAME = DELIVERABLES / "trained_agent_output.png"
RANDOM_FRAME = DELIVERABLES / "random_agent_output.png"
REWARD_CHART = DELIVERABLES / "random_vs_trained_rewards.png"
EPSILON_CHART = DELIVERABLES / "epsilon_decay_curve.png"
FLOW_DIAGRAM = DELIVERABLES / "state_action_flow.png"
EVAL_TREND = DELIVERABLES / "trained_agent_eval_trend.png"
REWARD_DISTRIBUTION = DELIVERABLES / "reward_distribution_comparison.png"
BEST_FRAME = DELIVERABLES / "best_model_result.png"


def save_frame(frame: np.ndarray, output_path: Path, title: str) -> None:
    image = Image.fromarray(frame)
    image.save(output_path)
    print(f"Saved {title}: {output_path}")


def run_episode(env, action_fn):
    state, _ = env.reset(seed=42)
    frames = []
    rewards = []
    total_reward = 0.0
    done = False

    first_frame = env.render()
    if first_frame is not None:
        frames.append(first_frame)

    while not done:
        action = action_fn(state)
        next_state, reward, terminated, truncated, _ = env.step(action)
        done = terminated or truncated
        state = next_state
        total_reward += reward
        rewards.append(reward)

        frame = env.render()
        if frame is not None:
            frames.append(frame)

    return total_reward, rewards, frames


def select_best_frame(frames):
    if not frames:
        raise RuntimeError("No frames were captured from the environment.")
    return frames[len(frames) // 2]


def create_reward_chart(random_rewards, trained_rewards) -> None:
    labels = [f"Episode {idx + 1}" for idx in range(len(random_rewards))]
    x = np.arange(len(labels))
    width = 0.36

    plt.figure(figsize=(10, 5.5))
    plt.bar(x - width / 2, random_rewards, width, label="Random Policy", color="#d66b6b")
    plt.bar(x + width / 2, trained_rewards, width, label="Trained DQN", color="#4c8eda")
    plt.axhline(0, color="#333333", linewidth=1)
    plt.xticks(x, labels)
    plt.ylabel("Episode Reward")
    plt.title("Reward Comparison: Random vs Trained Agent")
    plt.legend()
    plt.tight_layout()
    plt.savefig(REWARD_CHART, dpi=220)
    plt.close()
    print(f"Saved reward chart: {REWARD_CHART}")


def create_epsilon_decay_chart(
    episodes: int = 1000,
    epsilon_start: float = 1.0,
    epsilon_min: float = 0.01,
    epsilon_decay: float = 0.995,
) -> None:
    epsilon = epsilon_start
    values = []
    for _ in range(episodes):
        values.append(epsilon)
        epsilon = max(epsilon_min, epsilon * epsilon_decay)

    plt.figure(figsize=(10, 5.5))
    plt.plot(values, color="#805ad5", linewidth=2.5)
    plt.xlabel("Episode")
    plt.ylabel("Epsilon")
    plt.title("Epsilon Decay During Training")
    plt.grid(alpha=0.25)
    plt.tight_layout()
    plt.savefig(EPSILON_CHART, dpi=220)
    plt.close()
    print(f"Saved epsilon decay chart: {EPSILON_CHART}")


def create_eval_trend_chart(trained_rewards) -> None:
    x = np.arange(1, len(trained_rewards) + 1)
    moving_avg = np.cumsum(trained_rewards) / x

    plt.figure(figsize=(10, 5.5))
    plt.plot(x, trained_rewards, marker="o", linewidth=2, label="Episode Reward", color="#1f77b4")
    plt.plot(x, moving_avg, linewidth=2.5, label="Cumulative Average", color="#ff7f0e")
    plt.xlabel("Evaluation Episode")
    plt.ylabel("Reward")
    plt.title("Trained Agent Evaluation Trend")
    plt.legend()
    plt.grid(alpha=0.25)
    plt.tight_layout()
    plt.savefig(EVAL_TREND, dpi=220)
    plt.close()
    print(f"Saved evaluation trend chart: {EVAL_TREND}")


def create_reward_distribution_chart(random_rewards, trained_rewards) -> None:
    plt.figure(figsize=(10, 5.5))
    bins = np.linspace(min(random_rewards + trained_rewards), max(random_rewards + trained_rewards), 8)
    plt.hist(random_rewards, bins=bins, alpha=0.7, label="Random Policy", color="#d66b6b")
    plt.hist(trained_rewards, bins=bins, alpha=0.7, label="Trained DQN", color="#4c8eda")
    plt.xlabel("Reward")
    plt.ylabel("Frequency")
    plt.title("Reward Distribution: Random vs Trained Agent")
    plt.legend()
    plt.tight_layout()
    plt.savefig(REWARD_DISTRIBUTION, dpi=220)
    plt.close()
    print(f"Saved reward distribution chart: {REWARD_DISTRIBUTION}")


def create_state_action_flow_diagram() -> None:
    fig, ax = plt.subplots(figsize=(11, 4.8))
    ax.set_xlim(0, 1)
    ax.set_ylim(0, 1)
    ax.axis("off")
    fig.patch.set_facecolor("#f7fafc")

    box_style = dict(boxstyle="round,pad=0.4", facecolor="#e6f0ff", edgecolor="#2c5282", linewidth=2)
    highlight_style = dict(boxstyle="round,pad=0.4", facecolor="#fff4d6", edgecolor="#b7791f", linewidth=2)

    ax.text(0.12, 0.55, "State\n(8 features)", ha="center", va="center", fontsize=15, bbox=box_style)
    ax.text(0.36, 0.55, "DQN Agent", ha="center", va="center", fontsize=15, bbox=highlight_style)
    ax.text(0.58, 0.55, "Action\n(4 choices)", ha="center", va="center", fontsize=15, bbox=box_style)
    ax.text(0.82, 0.55, "Environment\nReward + Next State", ha="center", va="center", fontsize=15, bbox=box_style)

    arrowprops = dict(arrowstyle="-|>", linewidth=2, color="#2d3748")
    ax.annotate("", xy=(0.28, 0.55), xytext=(0.19, 0.55), arrowprops=arrowprops)
    ax.annotate("", xy=(0.50, 0.55), xytext=(0.44, 0.55), arrowprops=arrowprops)
    ax.annotate("", xy=(0.72, 0.55), xytext=(0.65, 0.55), arrowprops=arrowprops)
    ax.annotate("", xy=(0.12, 0.34), xytext=(0.82, 0.34), arrowprops=arrowprops)

    ax.text(0.47, 0.38, "feedback loop", ha="center", va="bottom", fontsize=12, color="#4a5568")
    ax.set_title("State-Action-Reward Flow in LunarLander DQN", fontsize=18, color="#1a365d", pad=12)
    plt.tight_layout()
    plt.savefig(FLOW_DIAGRAM, dpi=220)
    plt.close()
    print(f"Saved state-action flow diagram: {FLOW_DIAGRAM}")


def evaluate_policies(num_eval_episodes: int = 8):
    random.seed(42)
    np.random.seed(42)
    torch.manual_seed(42)

    trained_env = gym.make("LunarLander-v3", render_mode="rgb_array")
    random_env = gym.make("LunarLander-v3", render_mode="rgb_array")
    eval_env = gym.make("LunarLander-v3")

    agent = DQNAgent()
    state_dict = torch.load(MODEL_PATH, map_location=agent.device)
    agent.q_network.load_state_dict(state_dict)
    agent.target_network.load_state_dict(state_dict)
    agent.epsilon = 0.0

    try:
        random_total, _, random_frames = run_episode(
            random_env,
            lambda state: random_env.action_space.sample(),
        )
        trained_total, _, trained_frames = run_episode(
            trained_env,
            lambda state: agent.select_action(state),
        )

        save_frame(select_best_frame(random_frames), RANDOM_FRAME, "random policy frame")
        save_frame(select_best_frame(trained_frames), TRAINED_FRAME, "trained policy frame")
        save_frame(select_best_frame(trained_frames), BEST_FRAME, "best model result frame")

        random_rewards = []
        trained_rewards = []

        for _ in range(num_eval_episodes):
            state, _ = eval_env.reset()
            done = False
            total = 0.0
            while not done:
                action = eval_env.action_space.sample()
                state, reward, terminated, truncated, _ = eval_env.step(action)
                done = terminated or truncated
                total += reward
            random_rewards.append(total)

        for _ in range(num_eval_episodes):
            state, _ = eval_env.reset()
            done = False
            total = 0.0
            while not done:
                action = agent.select_action(state)
                state, reward, terminated, truncated, _ = eval_env.step(action)
                done = terminated or truncated
                total += reward
            trained_rewards.append(total)

        create_reward_chart(random_rewards, trained_rewards)
        create_epsilon_decay_chart()
        create_eval_trend_chart(trained_rewards)
        create_reward_distribution_chart(random_rewards, trained_rewards)
        create_state_action_flow_diagram()

        print(f"Single random episode reward : {random_total:.2f}")
        print(f"Single trained episode reward: {trained_total:.2f}")
        print(f"Average random reward        : {np.mean(random_rewards):.2f}")
        print(f"Average trained reward       : {np.mean(trained_rewards):.2f}")
    finally:
        trained_env.close()
        random_env.close()
        eval_env.close()


if __name__ == "__main__":
    if not MODEL_PATH.exists():
        raise FileNotFoundError(f"Missing trained model: {MODEL_PATH}")
    evaluate_policies()
