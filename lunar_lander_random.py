import gymnasium as gym


# Set to True to watch the environment with a visible window.
RENDER_HUMAN = True
EPISODES = 5


def demo():
    env = gym.make("LunarLander-v3", render_mode="human")
    agent = DQNAgent()

    agent.q_network.load_state_dict(torch.load("dqn_lunar.pth"))
    agent.epsilon = 0

    for episode in range(3):
        state, _ = env.reset()
        done = False
        total_reward = 0

        while not done:
            action = agent.select_action(state)
            state, reward, terminated, truncated, _ = env.step(action)
            done = terminated or truncated
            total_reward += reward

        print(f"Demo Episode {episode+1}: Reward = {total_reward}")

    env.close()
