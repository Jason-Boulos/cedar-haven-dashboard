import styled from "styled-components";

const DashboardBox = styled.div`
  /* Box */
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border: 1px solid var(--color-grey-100);
  border-radius: 1.2rem;
  box-shadow: var(--shadow-sm);

  padding: 2.4rem;

  display: flex;
  flex-direction: column;
  gap: 2.4rem;
  transition: all 0.3s ease;

  &:hover {
    box-shadow: var(--shadow-md);
    transform: translateY(-2px);
  }

  @media (max-width: 768px) {
    padding: 1.6rem;
    gap: 1.6rem;
  }
`;

export default DashboardBox;
