import { useState, useCallback, useRef, useEffect } from 'react';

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
  const jointsRef = useRef<ArmJoints>(joints);

  // joints가 변경될 때마다 ref 업데이트
  useEffect(() => {
    jointsRef.current = joints;
  }, [joints]);

  const updateJoint = useCallback((index: number, angle: number, callback?: (newJoints: ArmJoints) => void) => {
    const newJoints = [...jointsRef.current] as ArmJoints;
    newJoints[index] = Math.round(angle);

    setJoints(newJoints);

    // 콜백이 있으면 업데이트된 값으로 즉시 호출
    if (callback) {
      callback(newJoints);
    }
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
