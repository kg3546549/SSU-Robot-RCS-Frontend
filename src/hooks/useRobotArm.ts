import { useState, useCallback } from 'react';

export type ArmJoints = [number, number, number, number, number, number];

interface UseRobotArmProps {
  initialJoints?: ArmJoints;
  initialSpeed?: number;
}

const DEFAULT_JOINTS: ArmJoints = [90, 145, 0, 45, 90, 30];
const DEFAULT_SPEED = 1000;

export const useRobotArm = ({
  initialJoints = DEFAULT_JOINTS,
  initialSpeed = DEFAULT_SPEED,
}: UseRobotArmProps = {}) => {
  const [joints, setJoints] = useState<ArmJoints>(initialJoints);
  const [speed, setSpeed] = useState<number>(initialSpeed);

  const updateJoint = useCallback((index: number, angle: number) => {
    setJoints((prev) => {
      const newJoints = [...prev] as ArmJoints;
      newJoints[index] = Math.round(angle);
      return newJoints;
    });
  }, []);

  const updateAllJoints = useCallback((newJoints: ArmJoints) => {
    setJoints(newJoints);
  }, []);

  const updateSpeed = useCallback((newSpeed: number) => {
    setSpeed(newSpeed);
  }, []);

  const resetToDefault = useCallback(() => {
    setJoints(DEFAULT_JOINTS);
    setSpeed(DEFAULT_SPEED);
  }, []);

  return {
    joints,
    speed,
    updateJoint,
    updateAllJoints,
    updateSpeed,
    resetToDefault,
  };
};
